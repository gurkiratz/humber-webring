# Humber Webring

![Humber Webring](og.png)

A webring for Humber Polytechnic students and alumni who build and design things on the web. Live at **https://gurkiratz.github.io/humber-webring/**.

A webring is a circle of personal sites that link to each other. Every member puts a small widget on their site with a previous and a next arrow, and visitors follow the arrows around the ring.

Unofficial and student-run. Not affiliated with or endorsed by Humber Polytechnic.

## Who can join

Current students and alumni of any Humber program, as long as your site shows tech or design work: a portfolio, projects, a blog. Placeholder and "coming soon" pages have to wait.

## Joining

1. **Add the widget to your site.** The footer is the usual place. The [generator on the homepage](https://gurkiratz.github.io/humber-webring/#join) fills in your site for you, or copy a template from below.
2. **Fork this repo** and add yourself to the **bottom** of [`members.json`](members.json):

   ```json
   {
     "name": "Your Name",
     "url": "https://yoursite.com",
     "program": "Computer Programming",
     "year": 2027,
     "github": "your-username"
   }
   ```

   `year` is your graduation year, as a number. `github` is required so the ring can reach you if your site breaks.
3. **Open a pull request.** A check confirms that the file is valid, your site loads, and the widget is on it. Your site or a profile linked from it should mention that you studied at Humber.

## Widget

Replace `yoursite.com` with your site, written the same way as in `members.json` without the `https://`.

### HTML

```html
<div style="display:flex;align-items:center;gap:8px">
  <a href="https://gurkiratz.github.io/humber-webring/prev.html?from=yoursite.com" aria-label="Previous site">←</a>
  <a href="https://gurkiratz.github.io/humber-webring/" aria-label="Humber Webring">
    <img src="https://gurkiratz.github.io/humber-webring/icon.black.svg" alt="Humber Webring" width="24" height="24">
  </a>
  <a href="https://gurkiratz.github.io/humber-webring/next.html?from=yoursite.com" aria-label="Next site">→</a>
</div>
```

### JSX

```jsx
<div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
  <a href="https://gurkiratz.github.io/humber-webring/prev.html?from=yoursite.com" aria-label="Previous site">←</a>
  <a href="https://gurkiratz.github.io/humber-webring/" aria-label="Humber Webring">
    <img src="https://gurkiratz.github.io/humber-webring/icon.black.svg" alt="Humber Webring" width={24} height={24} />
  </a>
  <a href="https://gurkiratz.github.io/humber-webring/next.html?from=yoursite.com" aria-label="Next site">→</a>
</div>
```

### Script tag

If you would rather not paste markup, this renders the same widget where you place it:

```html
<script src="https://gurkiratz.github.io/humber-webring/widget.js" data-from="yoursite.com" data-theme="black"></script>
```

`data-theme` is `black`, `white` or `navy`.

Style the widget however suits your site. The only requirement is that the previous and next links stay.

## Icons

| File | Use |
| --- | --- |
| [`icon.black.svg`](icon.black.svg) | light sites |
| [`icon.white.svg`](icon.white.svg) | dark sites |
| [`icon.navy.svg`](icon.navy.svg) | navy |
| [`icon.custom.jsx`](icon.custom.jsx) | React component, any colour |
| [`button-88x31.png`](button-88x31.png) | classic 88x31 web button (also `.svg` and `@2x.png`) |

Host the icon yourself if you prefer.

## Other links

- `random.html` sends the visitor to a random member.
- `next.html` and `prev.html` also work without `from=` when the browser passes along the page the visitor came from.

## Keeping the ring healthy

Every Monday a check visits each site. If a site is down or has lost its widget, an issue is opened that tags the member. The issue closes by itself once the site passes again. A site that is still failing after 4 weeks gets a pull request to remove it, and the member can rejoin any time.

## Running it locally

There is no build step. Serve the folder with any static server:

```sh
npx serve .
node scripts/validate.mjs        # check members.json
node scripts/validate.mjs --all  # also visit every site
```

## Credits

Modelled on the [UW CS webring](https://cs.uwatering.com/) and the [SE webring](https://se-webring.xyz/), which follow the [XXIIVV webring](https://webring.xxiivv.com/). Maintained by [@gurkiratz](https://github.com/gurkiratz). MIT licensed.
