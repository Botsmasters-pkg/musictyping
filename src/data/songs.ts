import type { Song } from '../types';

interface RawTrackSpec {
  id: string;
  title: string;
  artist: string;
  genre: Song['genre'];
  difficulty: Song['difficulty'];
  bpm: number;
  youtubeId: string;
  viewsLabel: string;
  durationSec: number;
  durationLabel: string;
  released: string;
  decade: Song['decade'];
  section: Song['section'];
  tags: string[];
}

const RAW_TRACKS: RawTrackSpec[] = [
  // Trending & 2020s / Global Hits
  { id: 'stay', title: 'STAY', artist: 'The Kid LAROI & Justin Bieber', genre: 'Pop', difficulty: 'Hard', bpm: 170, youtubeId: 'kTJczUoc26U', viewsLabel: '1.1B', durationSec: 158, durationLabel: '2:38', released: 'Jul 2021', decade: '2020s', section: 'trending', tags: ['pop', 'fast', '2020s'] },
  { id: 'blinding-lights', title: 'Blinding Lights', artist: 'The Weeknd', genre: 'Pop', difficulty: 'Medium', bpm: 171, youtubeId: '4NRXx6U8ABQ', viewsLabel: '890M', durationSec: 263, durationLabel: '4:23', released: 'Nov 2019', decade: '2010s', section: 'trending', tags: ['synthwave', '80s vibe', 'fast'] },
  { id: 'levitating', title: 'Levitating', artist: 'Dua Lipa', genre: 'Pop', difficulty: 'Medium', bpm: 103, youtubeId: 'TUVcZfQe-Kw', viewsLabel: '950M', durationSec: 230, durationLabel: '3:50', released: 'Oct 2020', decade: '2020s', section: 'trending', tags: ['disco', 'pop', 'dance'] },
  { id: 'kesariya', title: 'Kesariya', artist: 'Arijit Singh', genre: 'Bollywood', difficulty: 'Medium', bpm: 98, youtubeId: 'BddP6PYo2gs', viewsLabel: '620M', durationSec: 174, durationLabel: '2:54', released: 'Jul 2022', decade: '2020s', section: 'trending', tags: ['bollywood', 'hindi', 'hinglish'] },
  { id: 'brown-munde', title: 'Brown Munde', artist: 'AP Dhillon', genre: 'Hip-Hop', difficulty: 'Hard', bpm: 96, youtubeId: 'VNs_cCtdbPc', viewsLabel: '740M', durationSec: 267, durationLabel: '4:27', released: 'Sep 2020', decade: '2020s', section: 'trending', tags: ['punjabi', 'hip-hop', 'hinglish'] },
  { id: 'dynamite', title: 'Dynamite', artist: 'BTS', genre: 'Pop', difficulty: 'Medium', bpm: 114, youtubeId: 'gdZLi9oWNZg', viewsLabel: '1.9B', durationSec: 223, durationLabel: '3:43', released: 'Aug 2020', decade: '2020s', section: 'trending', tags: ['k-pop', 'disco', 'upbeat'] },
  { id: 'butter', title: 'Butter', artist: 'BTS', genre: 'Pop', difficulty: 'Medium', bpm: 110, youtubeId: 'WMweEpGlu_U', viewsLabel: '1.0B', durationSec: 183, durationLabel: '3:03', released: 'May 2021', decade: '2020s', section: 'trending', tags: ['k-pop', 'dance', 'pop'] },
  { id: 'starboy', title: 'Starboy', artist: 'The Weeknd', genre: 'Pop', difficulty: 'Hard', bpm: 186, youtubeId: '34Na4j8AVgA', viewsLabel: '2.5B', durationSec: 273, durationLabel: '4:33', released: 'Sep 2016', decade: '2010s', section: 'trending', tags: ['r&b', 'daft punk', 'pop'] },
  { id: 'believer', title: 'Believer', artist: 'Imagine Dragons', genre: 'Rock', difficulty: 'Hard', bpm: 125, youtubeId: '7wtfhZwyrcc', viewsLabel: '2.7B', durationSec: 217, durationLabel: '3:37', released: 'Feb 2017', decade: '2010s', section: 'trending', tags: ['rock', 'energetic', 'rhythm'] },
  { id: 'counting-stars', title: 'Counting Stars', artist: 'OneRepublic', genre: 'Rock', difficulty: 'Medium', bpm: 122, youtubeId: 'hT_nvWreIhg', viewsLabel: '4.0B', durationSec: 284, durationLabel: '4:44', released: 'May 2013', decade: '2010s', section: 'trending', tags: ['pop rock', 'chorus', 'classic'] },
  { id: 'blank-space', title: 'Blank Space', artist: 'Taylor Swift', genre: 'Pop', difficulty: 'Medium', bpm: 96, youtubeId: 'e-ORhEE9VVg', viewsLabel: '3.5B', durationSec: 272, durationLabel: '4:32', released: 'Nov 2014', decade: '2010s', section: 'trending', tags: ['pop', 'story', 'punctuation'] },
  { id: 'khairiyat', title: 'Khairiyat', artist: 'Arijit Singh', genre: 'Bollywood', difficulty: 'Easy', bpm: 92, youtubeId: 'hoNb6HuNmU0', viewsLabel: '860M', durationSec: 270, durationLabel: '4:30', released: 'Sep 2019', decade: '2010s', section: 'trending', tags: ['bollywood', 'hindi', 'hinglish'] },
  { id: 'raataan-lambiyan', title: 'Raataan Lambiyan', artist: 'Jubin Nautiyal', genre: 'Bollywood', difficulty: 'Easy', bpm: 96, youtubeId: 'gvyUuxdRdR4', viewsLabel: '920M', durationSec: 230, durationLabel: '3:50', released: 'Jul 2021', decade: '2020s', section: 'trending', tags: ['bollywood', 'romantic', 'hinglish'] },
  { id: 'new-rules', title: 'New Rules', artist: 'Dua Lipa', genre: 'Pop', difficulty: 'Medium', bpm: 116, youtubeId: 'k2qgadSvNyU', viewsLabel: '3.1B', durationSec: 225, durationLabel: '3:45', released: 'Jul 2017', decade: '2010s', section: 'trending', tags: ['pop', 'dance', 'chorus'] },
  { id: 'old-town-road', title: 'Old Town Road', artist: 'Lil Nas X', genre: 'Hip-Hop', difficulty: 'Easy', bpm: 136, youtubeId: 'r7qovpFAGrQ', viewsLabel: '1.3B', durationSec: 158, durationLabel: '2:38', released: 'Dec 2018', decade: '2010s', section: 'trending', tags: ['country rap', 'short', 'viral'] },

  // Most Popular All-Time
  { id: 'shape-of-you', title: 'Shape of You', artist: 'Ed Sheeran', genre: 'Pop', difficulty: 'Hard', bpm: 96, youtubeId: 'JGwWNGJdvx8', viewsLabel: '6.3B', durationSec: 264, durationLabel: '4:24', released: 'Jan 2017', decade: '2010s', section: 'popular', tags: ['pop', 'chart topper', 'dancehall'] },
  { id: 'despacito', title: 'Despacito', artist: 'Luis Fonsi', genre: 'Pop', difficulty: 'Extreme', bpm: 89, youtubeId: 'kJQP7kiw5Fk', viewsLabel: '8.5B', durationSec: 281, durationLabel: '4:41', released: 'Jan 2017', decade: '2010s', section: 'popular', tags: ['latin', 'fast', 'challenge'] },
  { id: 'see-you-again', title: 'See You Again', artist: 'Wiz Khalifa', genre: 'Hip-Hop', difficulty: 'Hard', bpm: 80, youtubeId: 'RgKAFK5djSk', viewsLabel: '6.4B', durationSec: 237, durationLabel: '3:57', released: 'Mar 2015', decade: '2010s', section: 'popular', tags: ['hip-hop', 'emotional', 'classic'] },
  { id: 'uptown-funk', title: 'Uptown Funk', artist: 'Mark Ronson', genre: 'Pop', difficulty: 'Extreme', bpm: 115, youtubeId: 'OPf0YbXqDm0', viewsLabel: '5.3B', durationSec: 270, durationLabel: '4:30', released: 'Nov 2014', decade: '2010s', section: 'popular', tags: ['funk', 'fast', 'dance'] },
  { id: 'sugar', title: 'Sugar', artist: 'Maroon 5', genre: 'Pop', difficulty: 'Medium', bpm: 120, youtubeId: '09R8_2nJtjg', viewsLabel: '4.1B', durationSec: 301, durationLabel: '5:01', released: 'Jan 2015', decade: '2010s', section: 'popular', tags: ['pop', 'upbeat', 'groove'] },
  { id: 'perfect', title: 'Perfect', artist: 'Ed Sheeran', genre: 'Pop', difficulty: 'Easy', bpm: 95, youtubeId: '2Vv-BfVoq4g', viewsLabel: '3.8B', durationSec: 279, durationLabel: '4:39', released: 'Mar 2017', decade: '2010s', section: 'popular', tags: ['ballad', 'slow', 'accuracy'] },
  { id: 'thinking-out-loud', title: 'Thinking Out Loud', artist: 'Ed Sheeran', genre: 'Pop', difficulty: 'Easy', bpm: 79, youtubeId: 'lp-EO5I60KA', viewsLabel: '3.8B', durationSec: 297, durationLabel: '4:57', released: 'Jun 2014', decade: '2010s', section: 'popular', tags: ['acoustic', 'warmup', 'slow'] },
  { id: 'faded', title: 'Faded', artist: 'Alan Walker', genre: 'Electronic', difficulty: 'Easy', bpm: 90, youtubeId: '60ItHLz5WEA', viewsLabel: '3.7B', durationSec: 213, durationLabel: '3:33', released: 'Dec 2015', decade: '2010s', section: 'popular', tags: ['edm', 'chill', 'beginner'] },
  { id: 'waka-waka', title: 'Waka Waka', artist: 'Shakira', genre: 'Pop', difficulty: 'Medium', bpm: 127, youtubeId: 'pRpeEdMmmQ0', viewsLabel: '4.1B', durationSec: 211, durationLabel: '3:31', released: 'May 2010', decade: '2010s', section: 'popular', tags: ['world cup', 'dance', 'upbeat'] },
  { id: 'roar', title: 'Roar', artist: 'Katy Perry', genre: 'Pop', difficulty: 'Easy', bpm: 90, youtubeId: 'CevxZvSJLk8', viewsLabel: '4.0B', durationSec: 269, durationLabel: '4:29', released: 'Aug 2013', decade: '2010s', section: 'popular', tags: ['anthem', 'pop', 'warmup'] },
  { id: 'dark-horse', title: 'Dark Horse', artist: 'Katy Perry', genre: 'Pop', difficulty: 'Medium', bpm: 132, youtubeId: '0KSOMA3QBU0', viewsLabel: '3.8B', durationSec: 225, durationLabel: '3:45', released: 'Dec 2013', decade: '2010s', section: 'popular', tags: ['trap', 'pop', 'chorus'] },
  { id: 'shake-it-off', title: 'Shake It Off', artist: 'Taylor Swift', genre: 'Pop', difficulty: 'Medium', bpm: 160, youtubeId: 'nfWlot6h_JM', viewsLabel: '3.5B', durationSec: 242, durationLabel: '4:02', released: 'Aug 2014', decade: '2010s', section: 'popular', tags: ['upbeat', 'fast', 'pop'] },
  { id: 'let-her-go', title: 'Let Her Go', artist: 'Passenger', genre: 'Classic', difficulty: 'Easy', bpm: 75, youtubeId: 'RBumgq5yVrA', viewsLabel: '3.7B', durationSec: 254, durationLabel: '4:14', released: 'Jul 2012', decade: '2010s', section: 'popular', tags: ['acoustic', 'folk', 'accuracy'] },
  { id: 'baby', title: 'Baby', artist: 'Justin Bieber', genre: 'Pop', difficulty: 'Easy', bpm: 65, youtubeId: 'kffacxfA7G4', viewsLabel: '3.2B', durationSec: 225, durationLabel: '3:45', released: 'Jan 2010', decade: '2010s', section: 'popular', tags: ['classic', 'pop', 'beginner'] },
  { id: 'hello', title: 'Hello', artist: 'Adele', genre: 'Pop', difficulty: 'Easy', bpm: 79, youtubeId: 'YQHsXMglC9A', viewsLabel: '3.1B', durationSec: 367, durationLabel: '6:07', released: 'Oct 2015', decade: '2010s', section: 'popular', tags: ['soul', 'ballad', 'slow'] },
  { id: 'love-the-way-you-lie', title: 'Love The Way You Lie', artist: 'Eminem', genre: 'Hip-Hop', difficulty: 'Extreme', bpm: 87, youtubeId: 'uelHwf8o7_U', viewsLabel: '2.8B', durationSec: 267, durationLabel: '4:27', released: 'Jun 2010', decade: '2010s', section: 'popular', tags: ['rap', 'rihanna', 'fast flow'] },
  { id: 'rockabye', title: 'Rockabye', artist: 'Clean Bandit', genre: 'Electronic', difficulty: 'Medium', bpm: 102, youtubeId: 'papuvlVeZg8', viewsLabel: '3.0B', durationSec: 253, durationLabel: '4:13', released: 'Oct 2016', decade: '2010s', section: 'popular', tags: ['dance', 'electronic', 'pop'] },
  { id: 'diamonds', title: 'Diamonds', artist: 'Rihanna', genre: 'Pop', difficulty: 'Easy', bpm: 92, youtubeId: 'lWA2pjMjpBs', viewsLabel: '2.4B', durationSec: 282, durationLabel: '4:42', released: 'Sep 2012', decade: '2010s', section: 'popular', tags: ['ballad', 'pop', 'smooth'] },

  // Featured, Bollywood, Rock & Classics (70s / 80s / 90s / 2000s / 2010s)
  { id: 'sorry', title: 'Sorry', artist: 'Justin Bieber', genre: 'Pop', difficulty: 'Medium', bpm: 100, youtubeId: 'fRh_vgS2dFE', viewsLabel: '3.8B', durationSec: 205, durationLabel: '3:25', released: 'Oct 2015', decade: '2010s', section: 'new', tags: ['dancehall', 'pop', 'smooth'] },
  { id: 'memories', title: 'Memories', artist: 'Maroon 5', genre: 'Pop', difficulty: 'Easy', bpm: 91, youtubeId: 'SlPhMPnQ58k', viewsLabel: '1.1B', durationSec: 195, durationLabel: '3:15', released: 'Sep 2019', decade: '2010s', section: 'new', tags: ['chill', 'melodic', 'warmup'] },
  { id: 'cheap-thrills', title: 'Cheap Thrills', artist: 'Sia', genre: 'Pop', difficulty: 'Medium', bpm: 90, youtubeId: 'nYh-n7EOtMA', viewsLabel: '2.0B', durationSec: 224, durationLabel: '3:44', released: 'Feb 2016', decade: '2010s', section: 'new', tags: ['dance', 'sean paul', 'pop'] },
  { id: 'shallow', title: 'Shallow', artist: 'Lady Gaga & Bradley Cooper', genre: 'Pop', difficulty: 'Easy', bpm: 96, youtubeId: 'bo_efYhYU2A', viewsLabel: '1.7B', durationSec: 217, durationLabel: '3:37', released: 'Sep 2018', decade: '2010s', section: 'new', tags: ['duet', 'acoustic', 'ballad'] },
  { id: 'stitches', title: 'Stitches', artist: 'Shawn Mendes', genre: 'Pop', difficulty: 'Medium', bpm: 150, youtubeId: 'VbfpW0pbvaU', viewsLabel: '1.6B', durationSec: 240, durationLabel: '4:00', released: 'May 2015', decade: '2010s', section: 'new', tags: ['pop', 'acoustic', 'chorus'] },
  { id: 'too-good-at-goodbyes', title: 'Too Good At Goodbyes', artist: 'Sam Smith', genre: 'Pop', difficulty: 'Easy', bpm: 92, youtubeId: 'J_ub7Etch2U', viewsLabel: '1.5B', durationSec: 264, durationLabel: '4:24', released: 'Sep 2017', decade: '2010s', section: 'new', tags: ['soul', 'slow', 'accuracy'] },
  { id: 'hymn-for-the-weekend', title: 'Hymn For The Weekend', artist: 'Coldplay', genre: 'Rock', difficulty: 'Medium', bpm: 90, youtubeId: 'YykjpeuMNEk', viewsLabel: '2.1B', durationSec: 260, durationLabel: '4:20', released: 'Jan 2016', decade: '2010s', section: 'new', tags: ['coldplay', 'anthem', 'pop rock'] },
  { id: 'radioactive', title: 'Radioactive', artist: 'Imagine Dragons', genre: 'Rock', difficulty: 'Medium', bpm: 136, youtubeId: 'ktvTqknDobU', viewsLabel: '1.6B', durationSec: 262, durationLabel: '4:22', released: 'Oct 2012', decade: '2010s', section: 'new', tags: ['rock', 'alt', 'electronic'] },
  { id: 'rockstar', title: 'rockstar', artist: 'Post Malone', genre: 'Hip-Hop', difficulty: 'Hard', bpm: 160, youtubeId: 'UceaB4D0jpo', viewsLabel: '1.2B', durationSec: 242, durationLabel: '4:02', released: 'Sep 2017', decade: '2010s', section: 'new', tags: ['hip-hop', 'trap', 'flow'] },
  { id: 'humble', title: 'HUMBLE.', artist: 'Kendrick Lamar', genre: 'Hip-Hop', difficulty: 'Extreme', bpm: 150, youtubeId: 'tvTRZJ-4EyI', viewsLabel: '1.0B', durationSec: 183, durationLabel: '3:03', released: 'Mar 2017', decade: '2010s', section: 'new', tags: ['rap', 'fast', 'hip-hop'] },
  { id: 'lwymmd', title: 'Look What You Made Me Do', artist: 'Taylor Swift', genre: 'Pop', difficulty: 'Medium', bpm: 128, youtubeId: '3tmd-ClpJxA', viewsLabel: '1.5B', durationSec: 255, durationLabel: '4:15', released: 'Aug 2017', decade: '2010s', section: 'new', tags: ['pop', 'electropop', 'attitude'] },
  { id: 'tum-hi-ho', title: 'Tum Hi Ho', artist: 'Arijit Singh', genre: 'Bollywood', difficulty: 'Easy', bpm: 94, youtubeId: 'Umqb9KENgmk', viewsLabel: '450M', durationSec: 268, durationLabel: '4:28', released: 'Apr 2013', decade: '2010s', section: 'new', tags: ['bollywood', 'romantic', 'hinglish'] },
  { id: 'dil-diyan-gallan', title: 'Dil Diyan Gallan', artist: 'Atif Aslam', genre: 'Bollywood', difficulty: 'Easy', bpm: 88, youtubeId: 'SAcpESN_Fk4', viewsLabel: '820M', durationSec: 260, durationLabel: '4:20', released: 'Dec 2017', decade: '2010s', section: 'new', tags: ['bollywood', 'romantic', 'hinglish'] },
  { id: 'blue-eyes', title: 'Blue Eyes', artist: 'Yo Yo Honey Singh', genre: 'Bollywood', difficulty: 'Medium', bpm: 102, youtubeId: 'NbyHNASFi6U', viewsLabel: '690M', durationSec: 242, durationLabel: '4:02', released: 'Nov 2013', decade: '2010s', section: 'new', tags: ['punjabi', 'bollywood', 'hinglish'] },

  // Legends & Classics (70s / 80s / 90s)
  { id: 'bohemian-rhapsody', title: 'Bohemian Rhapsody', artist: 'Queen', genre: 'Classic', difficulty: 'Hard', bpm: 72, youtubeId: 'fJ9rUzIMcZQ', viewsLabel: '1.8B', durationSec: 359, durationLabel: '5:59', released: 'Oct 1975', decade: '1970s', section: 'popular', tags: ['queen', '70s', 'rock opera'] },
  { id: 'another-brick-in-the-wall', title: 'Another Brick In The Wall', artist: 'Pink Floyd', genre: 'Classic', difficulty: 'Easy', bpm: 104, youtubeId: 'YR5ApYxkU-U', viewsLabel: '780M', durationSec: 242, durationLabel: '4:02', released: 'Nov 1979', decade: '1970s', section: 'new', tags: ['pink floyd', '70s', 'classic rock'] },
  { id: 'let-it-be', title: 'Let It Be', artist: 'The Beatles', genre: 'Classic', difficulty: 'Easy', bpm: 72, youtubeId: 'QDYfEBY9NM4', viewsLabel: '490M', durationSec: 243, durationLabel: '4:03', released: 'Mar 1970', decade: '1970s', section: 'new', tags: ['beatles', '70s', 'piano'] },
  { id: 'sweet-child-o-mine', title: "Sweet Child O' Mine", artist: "Guns N' Roses", genre: 'Rock', difficulty: 'Medium', bpm: 125, youtubeId: '1w7OgIMMRc4', viewsLabel: '1.7B', durationSec: 302, durationLabel: '5:02', released: 'Aug 1987', decade: '1980s', section: 'popular', tags: ['80s', 'rock', 'guitar'] },
  { id: 'never-gonna-give-you-up', title: 'Never Gonna Give You Up', artist: 'Rick Astley', genre: 'Classic', difficulty: 'Medium', bpm: 113, youtubeId: 'dQw4w9WgXcQ', viewsLabel: '1.6B', durationSec: 213, durationLabel: '3:33', released: 'Jul 1987', decade: '1980s', section: 'trending', tags: ['80s', 'retro', 'classic'] },
  { id: 'thunderstruck', title: 'Thunderstruck', artist: 'AC/DC', genre: 'Rock', difficulty: 'Hard', bpm: 134, youtubeId: 'v2AC41dglnM', viewsLabel: '1.5B', durationSec: 292, durationLabel: '4:52', released: 'Sep 1990', decade: '1990s', section: 'new', tags: ['90s', 'hard rock', 'anthem'] },
  { id: 'smells-like-teen-spirit', title: 'Smells Like Teen Spirit', artist: 'Nirvana', genre: 'Rock', difficulty: 'Medium', bpm: 117, youtubeId: 'hTWKbfoikeg', viewsLabel: '1.9B', durationSec: 279, durationLabel: '4:39', released: 'Sep 1991', decade: '1990s', section: 'popular', tags: ['90s', 'grunge', 'rock'] },
  { id: 'zombie', title: 'Zombie', artist: 'The Cranberries', genre: 'Rock', difficulty: 'Medium', bpm: 84, youtubeId: '6Ejga4kJUts', viewsLabel: '1.6B', durationSec: 307, durationLabel: '5:07', released: 'Sep 1994', decade: '1990s', section: 'new', tags: ['90s', 'alt rock', 'classic'] },
  { id: 'november-rain', title: 'November Rain', artist: "Guns N' Roses", genre: 'Rock', difficulty: 'Easy', bpm: 79, youtubeId: '8SbUC-UaAxE', viewsLabel: '2.2B', durationSec: 556, durationLabel: '9:16', released: 'Feb 1992', decade: '1990s', section: 'popular', tags: ['90s', 'ballad', 'rock'] },
  { id: 'thunder', title: 'Thunder', artist: 'Imagine Dragons', genre: 'Rock', difficulty: 'Easy', bpm: 168, youtubeId: 'fKopy74weus', viewsLabel: '2.2B', durationSec: 204, durationLabel: '3:24', released: 'Apr 2017', decade: '2010s', section: 'popular', tags: ['pop rock', 'catchy', 'easy'] },
  { id: 'someone-like-you', title: 'Someone Like You', artist: 'Adele', genre: 'Pop', difficulty: 'Easy', bpm: 67, youtubeId: 'hLQl3WQQoQ0', viewsLabel: '2.3B', durationSec: 285, durationLabel: '4:45', released: 'Jan 2011', decade: '2010s', section: 'popular', tags: ['piano', 'ballad', 'slow'] },
  { id: 'skyfall', title: 'Skyfall', artist: 'Adele', genre: 'Pop', difficulty: 'Easy', bpm: 76, youtubeId: 'DeumyOzKqgI', viewsLabel: '620M', durationSec: 289, durationLabel: '4:49', released: 'Oct 2012', decade: '2010s', section: 'new', tags: ['cinematic', 'slow', 'accuracy'] },
  { id: '24k-magic', title: '24K Magic', artist: 'Bruno Mars', genre: 'Pop', difficulty: 'Hard', bpm: 107, youtubeId: 'UqyT8IEBkvY', viewsLabel: '1.7B', durationSec: 227, durationLabel: '3:47', released: 'Oct 2016', decade: '2010s', section: 'popular', tags: ['funk', 'pop', 'fast'] },
  { id: 'thats-what-i-like', title: "That's What I Like", artist: 'Bruno Mars', genre: 'Pop', difficulty: 'Medium', bpm: 134, youtubeId: 'PMivT7MJ41M', viewsLabel: '2.3B', durationSec: 211, durationLabel: '3:31', released: 'Jan 2017', decade: '2010s', section: 'popular', tags: ['r&b', 'groove', 'pop'] },
  { id: 'lose-yourself', title: 'Lose Yourself', artist: 'Eminem', genre: 'Hip-Hop', difficulty: 'Extreme', bpm: 171, youtubeId: '_Yhyp-_hX2s', viewsLabel: '1.4B', durationSec: 326, durationLabel: '5:26', released: 'Oct 2002', decade: '2000s', section: 'popular', tags: ['rap', '2000s', 'extreme'] },
  { id: 'without-me', title: 'Without Me', artist: 'Eminem', genre: 'Hip-Hop', difficulty: 'Extreme', bpm: 112, youtubeId: 'YVkUvmDQ3HY', viewsLabel: '2.0B', durationSec: 298, durationLabel: '4:58', released: 'May 2002', decade: '2000s', section: 'popular', tags: ['rap', '2000s', 'fast flow'] },
  { id: 'not-afraid', title: 'Not Afraid', artist: 'Eminem', genre: 'Hip-Hop', difficulty: 'Hard', bpm: 115, youtubeId: 'j5-yKhDd64s', viewsLabel: '1.9B', durationSec: 259, durationLabel: '4:19', released: 'Apr 2010', decade: '2010s', section: 'new', tags: ['rap', 'anthem', 'hip-hop'] },
  { id: 'yummy', title: 'Yummy', artist: 'Justin Bieber', genre: 'Pop', difficulty: 'Easy', bpm: 146, youtubeId: '8EJ3zbKTWQ8', viewsLabel: '830M', durationSec: 231, durationLabel: '3:51', released: 'Jan 2020', decade: '2020s', section: 'new', tags: ['2020s', 'pop', 'repetitive'] },
  { id: 'before-you-go', title: 'Before You Go', artist: 'Lewis Capaldi', genre: 'Pop', difficulty: 'Easy', bpm: 112, youtubeId: 'Jtauh8GcxBY', viewsLabel: '520M', durationSec: 247, durationLabel: '4:07', released: 'Nov 2019', decade: '2010s', section: 'new', tags: ['ballad', 'pop', 'accuracy'] },
  { id: 'agar-tum-saath-ho', title: 'Agar Tum Saath Ho', artist: 'Arijit Singh', genre: 'Bollywood', difficulty: 'Easy', bpm: 88, youtubeId: 'sK7riqg2mr4', viewsLabel: '610M', durationSec: 341, durationLabel: '5:41', released: 'Oct 2015', decade: '2010s', section: 'new', tags: ['bollywood', 'hindi', 'hinglish'] },
  { id: 'nadaan-parinde', title: 'Nadaan Parinde', artist: 'Mohit Chauhan', genre: 'Bollywood', difficulty: 'Medium', bpm: 105, youtubeId: '6MgsHSAcI9k', viewsLabel: '240M', durationSec: 386, durationLabel: '6:26', released: 'Oct 2011', decade: '2010s', section: 'new', tags: ['bollywood', 'rockstar', 'hinglish'] },
];

const ACCENT_PALETTE: Array<[string, string]> = [
  ['#7c5cfc', '#2dd4bf'],
  ['#f43f5e', '#a855f7'],
  ['#f59e0b', '#ef4444'],
  ['#3b82f6', '#2dd4bf'],
  ['#ec4899', '#7c5cfc'],
  ['#10b981', '#06b6d4'],
];

export const BUILTIN_SONGS: Song[] = RAW_TRACKS.map((t, idx) => {
  const [accent, accentSecondary] = ACCENT_PALETTE[idx % ACCENT_PALETTE.length];
  return {
    ...t,
    coverUrl: `https://i.ytimg.com/vi/${t.youtubeId}/mqdefault.jpg`,
    accent,
    accentSecondary,
    lines: [
      {
        id: `${t.id}-1`,
        text: 'Press Start Typing to load synced lyrics and play video.',
        startSec: 0,
        endSec: 5,
      },
    ],
  };
});
