# Publishing the install page

The static site consists of `index.html` and `forum-chat-view.user.js`. Both can be hosted on any HTTPS web server in the same directory.

## GitHub Pages

1. In the repository’s **Settings → Pages**, choose **Deploy from a branch**.
2. Select **main** and **/(root)**, then save.
3. Wait for the Pages deployment and open the site URL shown in Settings.

The default URL in `site-config.json` is `https://behind-a-mask.github.io/guard-their-eyes`. If you use a custom domain or another host, change `siteUrl` to the site’s HTTPS base URL and run `npm run build` before publishing.

GitHub Pages is normally public, including when the source repository is private. Check your plan and organization settings before enabling it. No site has been deployed by this setup.

## Updates

Increment the version in `package.json` and the source version labels, then run `npm run build`. Publish the updated userscript at the same URL. The script’s update and download metadata point to the URL in `site-config.json`.
