import ftplib
import os
from pathlib import Path


def load_env_ftp(path: Path) -> dict[str, str]:
    values: dict[str, str] = {}
    if not path.exists():
        return values
    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, val = line.split("=", 1)
        values[key.strip()] = val.strip().strip('"').strip("'")
    return values


def ensure_remote_dir(ftp: ftplib.FTP, remote_dir: str) -> None:
    parts = [p for p in remote_dir.strip("/").split("/") if p]
    ftp.cwd("/")
    for part in parts:
        try:
            ftp.cwd(part)
        except ftplib.error_perm:
            ftp.mkd(part)
            ftp.cwd(part)


def upload_tree(ftp: ftplib.FTP, local_dir: Path, remote_root: str) -> int:
    count = 0
    for root, _dirs, files in os.walk(local_dir):
        root_path = Path(root)
        rel = root_path.relative_to(local_dir).as_posix()
        target_dir = remote_root.rstrip("/") if rel == "." else f"{remote_root.rstrip('/')}/{rel}"
        ensure_remote_dir(ftp, target_dir)
        for filename in sorted(files):
            local_file = root_path / filename
            with local_file.open("rb") as fh:
                ftp.storbinary(f"STOR {filename}", fh)
            print(f"Uploaded: {target_dir}/{filename} ({local_file.stat().st_size} bytes)")
            count += 1
    return count


def main() -> None:
    repo_root = Path(__file__).resolve().parent.parent
    dist_dir = repo_root / "dist"
    if not dist_dir.exists():
        raise SystemExit("dist/ directory not found. Run `npm run build` first.")

    env_cfg = load_env_ftp(repo_root / ".env.ftp")
    host = os.environ.get("FTP_HOST") or env_cfg.get("FTP_HOST", "ftpupload.net")
    user = os.environ.get("FTP_USER") or env_cfg.get("FTP_USER", "")
    password = os.environ.get("FTP_PASS") or env_cfg.get("FTP_PASS", "")
    remote_dir = os.environ.get("FTP_DIR") or env_cfg.get("FTP_DIR", "/htdocs")

    if not user or not password:
        raise SystemExit("Missing FTP_USER or FTP_PASS in .env.ftp or environment.")

    print(f"Connecting to {host} as {user} -> {remote_dir} ...")
    ftp = ftplib.FTP(host, timeout=30)
    ftp.login(user, password)
    ftp.set_pasv(True)
    try:
        uploaded = upload_tree(ftp, dist_dir, remote_dir)
        print(f"Done! Uploaded {uploaded} files to {remote_dir}.")
    finally:
        try:
            ftp.quit()
        except Exception:
            ftp.close()


if __name__ == "__main__":
    main()
