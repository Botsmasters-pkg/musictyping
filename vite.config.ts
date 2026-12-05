import crypto from 'node:crypto';
import react from '@vitejs/plugin-react';
import JavaScriptObfuscator from 'javascript-obfuscator';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

const CONTACT_NOTICE = 'If you want source code contact here: @FindToMyName';

function encryptPayload(plainText: string, keyBytes: Buffer): string {
  const input = Buffer.from(plainText, 'utf8');
  const out = Buffer.allocUnsafe(input.length);
  for (let i = 0; i < input.length; i++) {
    out[i] = input[i] ^ keyBytes[i % keyBytes.length] ^ ((i * 31) & 0xff);
  }
  return out.toString('base64');
}

function buildEncryptedLoader(encodedPayload: string, keyBytes: Buffer): string {
  const keyArrayLiteral = JSON.stringify(Array.from(keyBytes));
  const rawLoader = `
(function (_p) {
  var k = ${keyArrayLiteral};
  var bin = atob(_p);
  var bytes = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i) ^ k[i % k.length] ^ ((i * 31) & 255);
  }
  var code = new TextDecoder().decode(bytes);
  var blob = new Blob([code], { type: 'application/javascript' });
  var url = URL.createObjectURL(blob);
  import(url).finally(function () {
    URL.revokeObjectURL(url);
  });
})(__CIPHER_ARG__);
`;

  const obfuscatedShell = JavaScriptObfuscator.obfuscate(rawLoader, {
    compact: true,
    controlFlowFlattening: false,
    identifierNamesGenerator: 'hexadecimal',
    renameGlobals: false,
    stringArray: true,
    stringArrayEncoding: ['base64'],
    stringArrayThreshold: 0.75,
  }).getObfuscatedCode();

  if (!obfuscatedShell.includes('__CIPHER_ARG__')) {
    throw new Error('Encrypted loader placeholder missing after obfuscation');
  }

  return `/* ${CONTACT_NOTICE} */\n${obfuscatedShell.replace('__CIPHER_ARG__', JSON.stringify(encodedPayload))}`;
}

function sourceProtectionPlugin(): Plugin {
  return {
    name: 'source-protection-plugin',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      for (const fileName of Object.keys(bundle)) {
        const item = bundle[fileName];

        if (item.type === 'chunk') {
          // Keep vendor chunk (React/Lucide) fast and lightweight; obfuscate & encrypt app code
          if (fileName.includes('vendor')) {
            item.code = `/* ${CONTACT_NOTICE} */\n${item.code}`;
            continue;
          }

          const obfuscated = JavaScriptObfuscator.obfuscate(item.code, {
            compact: true,
            controlFlowFlattening: false,
            deadCodeInjection: false,
            identifierNamesGenerator: 'hexadecimal',
            renameGlobals: false,
            selfDefending: false,
            splitStrings: false,
            stringArray: true,
            stringArrayEncoding: ['base64'],
            stringArrayThreshold: 0.65,
            transformObjectKeys: false,
          }).getObfuscatedCode();

          // Only wrap standalone entry chunks without relative static imports
          if (item.isEntry && item.imports.length === 0) {
            const key = crypto.randomBytes(16);
            const encrypted = encryptPayload(obfuscated, key);
            item.code = buildEncryptedLoader(encrypted, key);
          } else {
            item.code = `/* ${CONTACT_NOTICE} */\n${obfuscated}`;
          }
        } else if (item.type === 'asset' && fileName.endsWith('.css')) {
          item.source = `/* ${CONTACT_NOTICE} */\n${String(item.source)}`;
        } else if (item.type === 'asset' && fileName === 'index.html') {
          const htmlStr = String(item.source);
          const cleanHtml = htmlStr
            .replace(/<!--[\s\S]*?-->/g, '')
            .replace(/>\s+</g, '><')
            .trim();
          item.source = `<!doctype html>\n<!--\n====================================================================\n  ${CONTACT_NOTICE}\n====================================================================\n-->\n${cleanHtml.replace(/^<!doctype html>/i, '')}`;
        }
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), sourceProtectionPlugin()],
  build: {
    sourcemap: false,
    minify: 'esbuild',
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'lucide-react'],
        },
      },
    },
  },
  test: {
    environment: 'node',
  },
});
