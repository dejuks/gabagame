PLAYACRE

A website with 53 original browser games, each on its own page.
The finished site is in this folder. Open index.html, or upload everything except source/ to a web host.
The files used to build the site are in source/.

CHANGING THE SITE
The site address, contact email and AdSense ID are set in source/site.config.mjs.
Edit that file, run "node build.mjs" in source/ (Node 20.11 or newer), then copy everything from source/dist/ over this folder.
Do not edit the .html files directly, because the next build replaces them.

ADSENSE
The AdSense code is in the header of every page. ads.txt names the same account.
ads.txt must be reachable at the top of the main domain: https://gabacloud.com/ads.txt

ADS BETWEEN ROUNDS
All 53 games are ready for Google's H5 Games Ads. They are switched off with h5Ads: 'off'.
After Google approves H5 Games Ads for the account, set h5Ads: 'on', build again and upload.
h5Ads: 'test' shows Google's sample ads. Do not leave a public site on 'test'.

WHERE THINGS ARE
Game text:  source/content.mjs (games 1 to 10), content2.mjs (11 to 20), content3.mjs (21 to 35 and most game categories), content4.mjs (36 to 51), content5.mjs (52 and 53, the 3D games)
Long guides with screenshots and test results:  source/guides.mjs, guides2.mjs and guides3.mjs, pictures in source/src/shots/
Artwork:    source/art.mjs, art2.mjs, art3.mjs, art4.mjs, art5.mjs
Games:      source/src/js/ (the 3D games also use three.js, stage3d.js and footballer.js from that folder)
Design:     source/src/css/site.css

THE OLD ADDRESS
playacre.gabacloud.com should send visitors to the main domain. Delete the old site files in the folder of that subdomain,
then put a file named .htaccess there with this one line:
Redirect 301 / https://gabacloud.com/
Do not put that file in the folder of gabacloud.com itself.
