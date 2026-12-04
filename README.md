# Spacekeeper

A macOS storage cleaner that **never deletes anything**.

Most cleaners ask you to trust a number and press a big button. Spacekeeper does
the opposite: it explains why every item is a candidate, moves only what you
picked into a quarantine folder, and lets you put it all back.

[Download the latest DMG](https://github.com/tatao4503/spacekeeper/releases/latest) · [한국어 문서](README.ko.md) · [사용설명서 (USER_GUIDE)](USER_GUIDE.html)

![Overview after scanning a home folder: 5.5 GB of candidates, split by risk](docs/screenshots/en/dashboard.png)

*Screenshots use a demo home folder (`/Users/Shared/demo`), not a real one.
The System Data numbers are from a real Mac.*

---

## Why another cleaner

**Quarantine is reversible.** Spacekeeper moves confirmed items to
`~/.spacekeeper/quarantine/` and records their original paths so you can restore
them. **Quarantine low-risk items** only includes low-risk candidates from the
current scan, even if you've manually selected other items. For quarantined
files, disk space is freed when you empty the macOS Trash in Finder.

<img src="docs/screenshots/en/quarantine.png" alt="Quarantine: each item shows where it came from, with Restore and Show in Finder" width="720">

**iCloud-synced folders are handled carefully.** If Desktop & Documents sync is
on, the confirmation says how many items live there — quarantining takes them
out of iCloud Drive until you restore them. When iCloud holds a move (it can,
on a full iCloud), Spacekeeper gives up after 60 seconds and leaves the item
where it was instead of hanging. Desktop and Documents themselves are never
moved.

**Every item explains itself.** Each candidate carries a reason ("Cargo can
rebuild this"), a caution, and a risk level. No opaque "Junk: 12.4 GB" buckets.

**Honest numbers.** Sizes are measured from allocated blocks (`st_blocks`), not
logical size, so sparse files and cloud placeholders don't inflate the total. The
UI says up front that APFS clones may make the real gain smaller. When a scan
stops at a limit, it says so instead of implying it saw everything.

**It knows what developers actually accumulate.** `node_modules`, Rust `target`,
Xcode `DerivedData`, `.next`, package manager caches, local LLM weights. On the
author's Mac these were ~23 GB that consumer cleaners never touch.

**Local only.** No account, no telemetry, and no external network calls. The
dashboard binds only to loopback; every API request must also carry a
per-launch 256-bit token and match the local Host/Origin. Python standard
library only — no third-party runtime dependencies.

## What it finds

| | |
|---|---|
| **Overview** | Large files, old downloads, regenerable caches, build artifacts — grouped by category with a size bar per group. Star a folder to re-scan it in one click |
| **Disk map** | Proportional treemap of what is actually using the disk, next to a ranked list. Large folders show what's inside them; click to go in |
| **Large files** | Files above a size you pick (10 MB – 1 GB), grouped by kind, with where each came from and when it was last used |
| **System Data** | Breaks apart the blob macOS won't explain — the only screen that measures system locations like `/Library/Developer` and `/private/var` ([details](#system-data)) |
| **Duplicates** | Byte-identical files (SHA-256). Quarantine the extra copies, or **share space**: every file stays where it is and they take the room of one (APFS clones). Copies that already share space are shown as such and not counted as reclaimable |
| **Similar photos** | Perceptual hash (dHash) finds the same photo at different sizes or compression |
| **Apps & leftovers** | Installed apps plus the support/cache/preference files they leave in `~/Library` |
| **Browser & mail caches** | Safari, Chrome, Firefox, Edge, Arc, Mail — caches only, never mail stores or site data |
| **Startup items** | Login items; disabling moves the plist to quarantine so it is reversible |
| **Quarantine** | Everything you moved, with restore and "empty to Trash" |
| **Auto-cleanup** | Off by default. When you turn it on and confirm, a background agent quarantines only an allowlist of rebuildable package/tool caches on a schedule |
| **Decision helper** | For big files that are hard to judge: where it came from, when it was last opened, whether copies exist elsewhere — clues only, no verdict |
| **History** | Every scan, quarantine, restore and empty, with a chart of how reclaimable space moved over time |
| **Diagnostics** | Whether protected folders are readable and quarantine/restore actually work |

![Disk map: a treemap of a home folder beside a ranked list of its largest folders](docs/screenshots/en/disk-map.png)

## System Data

macOS System Settings lumps everything it can't classify into one opaque
figure. Watching it climb past 100 GB with no way to see inside is the reason
this project exists — and most of that blob lives in system locations the
cleaning screens never measure.

![System Data broken into folders, with partly-measured areas marked and a Full Disk Access hint](docs/screenshots/en/system-data.png)

This screen breaks it apart: Xcode simulator runtimes, `/Library/Application
Support`, `/private/var` swap and scratch, app containers, device symbols, iOS
backups. On the machine it was built on that came to **96 GB, half of it
outside the home folder** and previously invisible to the app.

It is strictly read-only. Each area is graded:

| Grade | Meaning |
|---|---|
| **Cleanable here** | Home folder, regenerable — the normal quarantine flow already covers it |
| **Clean it yourself** | Only a dedicated tool removes it safely. The app explains what it is and shows the official command to copy. **It never runs it.** |
| **Managed by macOS** | Swap, scratch, logs. Left alone, and explained |

Nothing this screen finds outside your home folder is ever quarantined:
quarantine cannot undo a broken system, and this app's whole safety model is
*reversible or not at all*.
Every area says what it is, why it grows, and what clearing it costs — the same
explain-don't-decide stance as the rest of the app.

Sizes come from allocated blocks, and the screen states plainly that they won't
exactly match Apple's figure, because the two classify differently.

It also says what it **couldn't** see. Folders blocked by macOS privacy
protection are counted, the area is marked *partly measured*, and sizes get
"or more" — instead of quietly reporting the readable part as the whole.

Two tools sit under the list:

- **Reconcile the whole disk** walks the data volume and shows *volume usage =
  accounted for + not accounted for*, with the other volumes on the same disk
  (macOS, Preboot, Recovery, VM, Update) that no folder walk can see.
- **What grew since last time.** Each analysis is remembered locally, and the
  next one shows the change in free space and the areas that grew the most.

All of this was added after the screen failed on a real full disk: it found
30.9 GB of the 100+ GB macOS reported. The same disk now shows 87 GB or more,
with the remainder explained rather than missing.

## Requirements

- macOS 12 or later (Apple Silicon)
- Python 3.11+ (for running from source)

## Run from source

```bash
git clone <this-repo>
cd spacekeeper
python3 -m spacekeeper --serve      # http://127.0.0.1:8765
```

There is also a CLI that prints a read-only report:

```bash
python3 -m spacekeeper ~/Downloads
python3 -m spacekeeper ~ --duplicates
python3 -m spacekeeper ~ --plan --risk low
```

## Build the desktop app

The desktop app is Tauri v2 with the Python server bundled as a self-contained
sidecar, so the shipped `.app` needs no Python installed.

```bash
cd desktop
npm install
npm run build        # -> src-tauri/target/release/bundle/{macos,dmg}
```

The app lives in the menu bar; closing the window keeps it running, and "Quit"
from the tray stops the bundled server too.

> **Ad-hoc signing.** Releases are ad-hoc signed and have no Apple notarization,
> so macOS may block the first launch. The dialog only offers **Done**
> and **Move to Trash** — click **Done**, then open **System Settings → Privacy &
> Security**, scroll down to **Security** and click **Open Anyway**. You only do
> this once. (On macOS 14 and earlier, Control-click the app and choose **Open**
> instead.) Or build it yourself with the commands above.

## Full Disk Access

Spacekeeper opens to **Overview**, with your home folder selected. Click
**Analyze home folder** to run a read-only scan using the access it already has.
If permissions limit the scan, the results show how many entries were skipped
and offer an **Open System Settings** button. For a broader scan,
check Spacekeeper under **System Settings → Privacy & Security → Full Disk
Access**. If you change access, reopen the app and scan again.

## Safety model

1. No deletion. Selected items are moved to quarantine and logged in a manifest.
2. Restore returns an item to its exact original path.
3. Emptying quarantine moves to the macOS Trash, not `unlink`.
4. Moves are restricted to your home folder and `/Applications`. `/System`,
   `/Library`, `~/.ssh` and Keychains are refused outright.
5. Symlinks are never followed.
6. "Share space" replaces a duplicate with an APFS clone of the copy you keep.
   Spacekeeper compares the clone byte for byte with the destination file and
   rechecks both source and destination just before the swap. It skips files
   that changed during the operation, have hard links, are locked, are stored
   compressed, or live in an iCloud-synced folder. The volume must support APFS
   clones for this action.
7. Background scheduled runs notify only by default. Auto-quarantine is off
   until explicitly confirmed and is limited to package-download and tool
   caches; project dependencies, build outputs, and simulator data are excluded.

## Known limits

This is a personal tool released in the open, and it is honest about where that
shows:

- **Apple Silicon only**, macOS 12+. There is no Intel build.
- **Not notarized.** The first launch needs System Settings → Privacy &
  Security → **Open Anyway** (macOS 15 and later no longer accept right-click →
  Open). The path to fixing that is written up in [docs/NOTARIZATION.md](docs/NOTARIZATION.md);
  it needs an Apple Developer account, not more code.
- **Tested on one Mac.** Nobody has run this on hardware or a macOS version
  other than the one it was built on. If you can spare 30 minutes,
  [docs/TESTING_ON_ANOTHER_MAC.md](docs/TESTING_ON_ANOTHER_MAC.md) is a
  checklist for exactly that, and the results would be the single most useful
  thing anyone could send back.

## Development

```bash
python3 -m unittest discover -s tests
```

Contributions welcome. If you add a filesystem walker, it must skip cloud
containers (`~/Library/CloudStorage`, `~/Library/Mobile Documents`) and catch
`OSError` *during* iteration — offline placeholders otherwise stall for ~17
seconds per folder and then raise.

## License

MIT — see [LICENSE](LICENSE).
