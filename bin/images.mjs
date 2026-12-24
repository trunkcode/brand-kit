#!/usr/bin/env node
/**
 * Renders a product's images with headless Chrome.
 *
 *   node bin/images.mjs <product-dir> [--fonts <dir>]
 *
 * Reads `.brand-kit.json` and `design/symbol.svg` from the product, and the
 * colours and fonts from this repository. Set CHROME to use another Chrome
 * binary. See docs/images.md.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, execSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const args = process.argv.slice( 2 );
const fontsFlag = args.indexOf( '--fonts' );
const target = args.find( ( arg, i ) => ! arg.startsWith( '--' ) && ( -1 === fontsFlag || i !== fontsFlag + 1 ) );

if ( ! target || ! fs.existsSync( path.join( target, '.brand-kit.json' ) ) ) {
	console.error( 'Usage: node bin/images.mjs <product-dir> [--fonts <dir>]' );
	process.exit( 1 );
}

const toolsDir = path.dirname( path.dirname( fileURLToPath( import.meta.url ) ) );
const root = path.resolve( target );
const fonts = -1 === fontsFlag ? path.join( toolsDir, 'fonts' ) : path.resolve( args[ fontsFlag + 1 ] );
const chrome = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const brand = JSON.parse( fs.readFileSync( path.join( toolsDir, 'brand.json' ), 'utf8' ) );
const config = JSON.parse( fs.readFileSync( path.join( root, '.brand-kit.json' ), 'utf8' ) );
const { colors } = brand;
const { name, tagline, description, platform, accent = colors.electricCyan } = config;
const symbolFile = path.join( root, 'design/symbol.svg' );

const needsTagline = [ 'wordpress', 'app' ].includes( platform );
if ( ! name || ! description || ! fs.existsSync( symbolFile ) || ( needsTagline && ! tagline ) ) {
	console.error( 'Set name, description (and tagline for WordPress and apps) in .brand-kit.json, and add design/symbol.svg.' );
	process.exit( 1 );
}

for ( const font of [ 'alata/Alata-Regular.ttf', 'outfit/Outfit-Digits.ttf', 'roboto-slab/RobotoSlab[wght].ttf' ] ) {
	if ( ! fs.existsSync( path.join( fonts, font ) ) ) {
		console.error( `Missing font: ${ path.join( fonts, font ) }` );
		process.exit( 1 );
	}
}

function repoSlug() {
	try {
		const remote = execSync( 'git remote get-url origin', { cwd: root, encoding: 'utf8', stdio: [ 'ignore', 'pipe', 'ignore' ] } );
		const match = remote.trim().match( /github\.com[:/](.+?)(?:\.git)?$/ );
		return match ? match[ 1 ] : '';
	} catch {
		return '';
	}
}

// Accents must stay unique; see `products` in brand.json.
const repo = repoSlug();
const clash = brand.products.find( ( product ) => product.repo !== repo && product.accent.toUpperCase() === accent.toUpperCase() );
if ( clash ) {
	console.warn( `Warning: ${ clash.name } already uses the accent ${ accent }.` );
}

// Repositories owned by TrunkCode carry the TrunkCode logo (on-dark colourway); others don't.
const trunkcodeOwned = 'trunkcode' === repo.split( '/' )[ 0 ].toLowerCase();
const logoUri = `data:image/svg+xml;base64,${ fs.readFileSync( path.join( toolsDir, 'logo/horizontal/on-dark.svg' ) ).toString( 'base64' ) }`;
const logo = ( style ) => ( trunkcodeOwned ? `<img class="logo" alt="" src="${ logoUri }" style="position: absolute; display: block; ${ style }">` : '' );

// The symbol's shapes, on a 256 × 256 grid; `currentColor` becomes the accent.
const symbol = fs.readFileSync( symbolFile, 'utf8' ).replace( /^[\s\S]*?<svg[^>]*>/, '' ).replace( /<\/svg>\s*$/, '' ).trim().replaceAll( 'currentColor', accent );

const symbolSvg = ( className ) => `<svg class="${ className }" viewBox="0 0 256 256">${ symbol }</svg>`;

const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
	<defs>
		<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
			<stop offset="0" stop-color="${ colors.midnightNavy }"/>
			<stop offset="1" stop-color="${ colors.royalBlue }"/>
		</linearGradient>
	</defs>
	<rect width="256" height="256" fill="url(#bg)"/>
	${ symbol }
</svg>
`;

const background = `linear-gradient(to right, ${ colors.midnightNavy } 0%, ${ colors.midnightNavy } 30%, ${ colors.royalBlue } 100%)`;

const page = ( width, height, css, body, scale = 1 ) => `<!DOCTYPE html>
<html><head><style>
@font-face { font-family: Alata; src: url("${ pathToFileURL( path.join( fonts, 'alata/Alata-Regular.ttf' ) ) }"); }
@font-face { font-family: Alata; unicode-range: U+0030-0039; src: url("${ pathToFileURL( path.join( fonts, 'outfit/Outfit-Digits.ttf' ) ) }"); }
@font-face { font-family: "Roboto Slab"; font-weight: 100 900; src: url("${ pathToFileURL( path.join( fonts, 'roboto-slab/RobotoSlab[wght].ttf' ) ) }"); }
html, body { margin: 0; width: ${ width * scale }px; height: ${ height * scale }px; overflow: hidden; }
.canvas { position: relative; width: ${ width }px; height: ${ height }px; overflow: hidden; zoom: ${ scale }; color: ${ colors.white }; }
.ring { position: absolute; border-radius: 50%; border: 2px solid ${ colors.ring }; }
${ css }
</style></head><body><div class="canvas">${ body }</div></body></html>`;

// WordPress.org banner: tagline on one side, symbol on the other; `rtl` mirrors it.
function banner( rtl ) {
	const start = rtl ? 'right' : 'left';
	const end = rtl ? 'left' : 'right';
	return {
		css: `
.canvas { background: ${ background.replace( 'to right', `to ${ end }` ) }; font-family: Alata; }
.text { position: absolute; ${ start }: 96px; top: 0; bottom: 0; width: 820px; display: flex; flex-direction: column; justify-content: center; text-align: ${ start }; }
.name { font-size: 36px; line-height: 1.2; margin-bottom: 18px; }
.tagline { font-size: 72px; line-height: 1.12; }
.symbol { position: absolute; ${ end }: 150px; top: 70px; width: 360px; height: 360px; }`,
		body: `
<div class="ring" style="width: 760px; height: 760px; ${ end }: -120px; top: -130px; border-width: 28px;"></div>
<div class="ring" style="width: 420px; height: 420px; ${ end }: 120px; top: 40px; border-width: 14px;"></div>
<div class="text"><div class="name">${ name }</div><div class="tagline">${ tagline }</div></div>
${ symbolSvg( 'symbol' ) }
${ logo( `${ start }: 96px; bottom: 60px; height: 34px;` ) }`,
	};
}

// GitHub README banner: the name and symbol only; the description is text below it. A long name is set smaller,
// so it ends before the ring.
const readmeBanner = {
	css: `
.canvas { background: ${ background }; font-family: Alata; }
.name { position: absolute; left: 80px; top: 0; bottom: 0; display: flex; align-items: center; font-size: ${ name.length > 20 ? 54 : 68 }px; }
.symbol { position: absolute; right: 110px; top: 40px; width: 240px; height: 240px; }`,
	body: `
<div class="ring" style="width: 520px; height: 520px; right: -60px; top: -100px; border-width: 20px;"></div>
<div class="name">${ name }</div>
${ symbolSvg( 'symbol' ) }
${ logo( 'left: 80px; top: 40px; height: 28px;' ) }`,
};

// GitHub social preview: name, description and repository address. A long name wraps to two lines and starts
// higher; with the TrunkCode logo above it there's no room for that, so it's set smaller on one line instead.
const longName = name.length > 20;
const smallName = longName && trunkcodeOwned;
const socialPreview = {
	css: `
.canvas { background: ${ background }; }
.text { position: absolute; left: 96px; top: ${ longName && ! smallName ? 96 : 150 }px; width: 780px; }
.name { font-family: Alata; font-size: ${ smallName ? 62 : 84 }px; line-height: 1.1; }
.description { margin-top: 28px; font-family: "Roboto Slab"; font-weight: 400; font-size: 34px; line-height: 1.4; opacity: 0.85; }
.url { position: absolute; left: 96px; bottom: 90px; font-family: "Roboto Slab"; font-weight: 400; font-size: 24px; opacity: 0.7; }
.symbol { position: absolute; right: 96px; top: 180px; width: 280px; height: 280px; }`,
	body: `
<div class="ring" style="width: 720px; height: 720px; right: -110px; top: -40px; border-width: 26px;"></div>
<div class="text"><div class="name">${ name }</div><div class="description">${ description }</div></div>
<div class="url">${ repo ? `github.com/${ repo }` : '' }</div>
${ symbolSvg( 'symbol' ) }
${ logo( 'left: 96px; top: 70px; height: 40px;' ) }`,
};

// Google Play feature graphic: like the WordPress.org banner, sized for Play.
const featureGraphic = {
	css: `
.canvas { background: ${ background }; font-family: Alata; }
.text { position: absolute; left: 64px; top: 0; bottom: 0; width: 560px; display: flex; flex-direction: column; justify-content: center; }
.name { font-size: 30px; line-height: 1.2; margin-bottom: 14px; }
.tagline { font-size: 54px; line-height: 1.12; }
.symbol { position: absolute; right: 92px; top: 100px; width: 300px; height: 300px; }`,
	body: `
<div class="ring" style="width: 600px; height: 600px; right: -100px; top: -50px; border-width: 24px;"></div>
<div class="ring" style="width: 360px; height: 360px; right: 62px; top: 70px; border-width: 12px;"></div>
<div class="text"><div class="name">${ name }</div><div class="tagline">${ tagline }</div></div>
${ symbolSvg( 'symbol' ) }
${ logo( 'left: 64px; bottom: 48px; height: 28px;' ) }`,
};

const tmp = fs.mkdtempSync( path.join( os.tmpdir(), 'brand-kit-images-' ) );

function render( file, width, height, html ) {
	const htmlFile = path.join( tmp, `${ path.basename( file ) }.html` );
	const out = path.join( root, file );
	fs.writeFileSync( htmlFile, html );
	fs.mkdirSync( path.dirname( out ), { recursive: true } );
	execFileSync(
		chrome,
		[ '--headless', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--virtual-time-budget=2000', `--window-size=${ width },${ height }`, `--screenshot=${ out }`, pathToFileURL( htmlFile ).href ],
		{ stdio: 'ignore' }
	);
	console.log( file );
}

// WordPress.org: icons and banners.
if ( 'wordpress' === platform ) {
	fs.mkdirSync( path.join( root, '.wordpress-org' ), { recursive: true } );
	fs.writeFileSync( path.join( root, '.wordpress-org/icon.svg' ), iconSvg );
	console.log( '.wordpress-org/icon.svg' );
	for ( const size of [ 256, 128 ] ) {
		render( `.wordpress-org/icon-${ size }x${ size }.png`, size, size, page( 256, 256, '', iconSvg.replace( '<svg ', '<svg style="display: block" ' ), size / 256 ) );
	}

	for ( const rtl of [ false, true ] ) {
		const { css, body } = banner( rtl );
		for ( const [ width, height, scale ] of [ [ 1544, 500, 1 ], [ 772, 250, 0.5 ] ] ) {
			render( `.wordpress-org/banner-${ width }x${ height }${ rtl ? '-rtl' : '' }.png`, width, height, page( 1544, 500, css, body, scale ) );
		}
	}
}

// Apps: the Google Play feature graphic. App icons are drawn per app; see docs/apps.md.
if ( 'app' === platform ) {
	render( 'store/feature-graphic.png', 1024, 500, page( 1024, 500, featureGraphic.css, featureGraphic.body ) );
}

// GitHub, also shown on npm: README banner and social preview.

render( '.github/assets/banner.png', 1280, 320, page( 1280, 320, readmeBanner.css, readmeBanner.body ) );
render( 'design/social-preview.png', 1280, 640, page( 1280, 640, socialPreview.css, socialPreview.body ) );

fs.rmSync( tmp, { recursive: true, force: true } );
