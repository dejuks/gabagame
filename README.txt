PLAYACRE WEBSITE

website/  The finished site. Upload everything inside it to your web host.
source/   The files used to build it.

Before launch, edit source/site.config.mjs (site address, contact email, AdSense ID),
then run "node build.mjs" in source/. It writes the updated site to source/dist/.
Game text is in content.mjs (games 1 to 10) and content2.mjs (11 to 20), artwork in art.mjs and art2.mjs, games in src/js/, design in src/css/.
