# How to send your videos

**The short answer:** put the original exported file into the right folder in `video-inbox`, then run one command.

## Add a video

1. Open `video-inbox` and choose the group:

| Folder | Group on the site |
|---|---|
| `ads` | Ads |
| `motion` | Motion design |
| `explainers` | Explainers |
| `clubs` | Clubs and bars |
| `stories` | Stories |

2. Copy the video into it. Name the file the way the title should look, for example `Petrol vs diesel.mp4`.
3. Run this in the project folder, or tell me the file is there:

```powershell
npm run videos
```

The tool makes the full video, the silent moving preview, the covers and the picture for shared links. It adds the video to the start page, gives it a page of its own and puts it in the sitemap. It only works on videos that are new or changed. Your original files are never changed.

Not on this computer? Share one Google Drive folder, set to "Anyone with the link, Viewer", and send me the link. Please don't use WhatsApp, it squeezes the quality badly.

## Write about it (recommended)

Put a text file with the same name beside the video, for example `Petrol vs diesel.txt`. Every line is optional:

```text
Title: Petrol vs diesel
Client: Name of the client
Year: 2026
Tools: Premiere Pro, After Effects
Preview: 2.0-3.9, 18.7-20.9
Cover: 20.1
Order: 1
Page: Petrol vs diesel, car explainer reel
Uploaded: 2026-07-11

Which one should you modify? Both sides get a fair fight.

The first paragraph for the video's own page. Say what the video is and who it is for.

A second paragraph, about what you did in the edit.
```

| Part | What it does |
|---|---|
| First text after the empty line | The caption under the video |
| Paragraphs after it | The text on the video's own page. Google reads it, so write what is true and special about this video |
| Preview | The moments the moving preview shows, in seconds |
| Cover | The still picture, in seconds |
| Order | Its place in the group |
| Page | The title in Google, 46 letters at most |
| Uploaded | The day it was first published |

Only name a client if they're happy to be shown. After a change in a text file, run `npm run videos` again.

## Replace a video

Copy the new version over the old file, with the same name, and run `npm run videos`. If the new file has another ending, for example `.mp4` instead of `.mkv`, move the old one out of the folder first.

## Remove or reorder

Show your videos with numbers:

```powershell
npm run videos -- list
```

Take one off the site, by number or by title:

```powershell
npm run videos -- remove "Home tour"
```

Put it back:

```powershell
npm run videos -- back "Home tour"
```

Move one to the front of its group:

```powershell
npm run videos -- first 7
```

The numbers change after each command, so look at the new list before the next one. No original is deleted. If a removed video is one of the top three or proves a skill, the tool tells you.

## Change the showreel

I cut the showreel from your videos. Recruiters will read it as **your** edit, so watch it and decide: keep it, or cut your own in Premiere Pro.

To use your own, replace these files in `public\media` and keep the names:

| File | What it is |
|---|---|
| `showreel.mp4` | Wide, 1600 × 900 |
| `showreel-tall.mp4` | For phones, 720 × 1280 |
| `showreel-loop.mp4` | A few silent seconds for the moving box |
| `showreel.webp`, `showreel-tall.webp` | The still pictures |

Then write its length in seconds in `src\data\page.ts`. The same file holds the three videos that play after it.

To change a single shot in my cut, edit the list in `design-proposal\showreel\make.py` on your computer. The notes at the top explain it. The music is Mixkit track 471, free to use.

## What to export

- MP4, H.264, 1080 × 1920 for vertical or 1920 × 1080 for wide
- The final version with captions and sound
- MOV, MKV and WebM also work

## Why your own files and not YouTube

Your videos start at once, show no YouTube logo, and can move on the page before someone clicks. Every video is a file on your own website, and Google can read it directly.

Lost an original? Open YouTube Studio, go to Content, click the three dots beside the video and choose Download. The quality is lower, but it's your own file.

## How many

Three or four strong videos in a group look better than ten average ones.
