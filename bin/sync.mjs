#!/usr/bin/env node
/**
 * Adds the shared community files to a product repository.
 *
 *   node bin/sync.mjs <product-dir> [--dry-run]
 *
 * - Creates files from templates/seed only where the product has none.
 *   Files in templates/<platform> replace or add to them.
 * - Creates .github/dependabot.yml for the package managers the product uses.
 * - Creates LICENSE from licenses/ if missing.
 * - Export-ignores `design` for platforms shipped as a zip.
 *
 * Platform tools (wp-plugin-tools, npm-package-tools, ...) run this after
 * their own sync. Run it again at any time.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const toolsDir = path.dirname( path.dirname( fileURLToPath( import.meta.url ) ) );
const args = process.argv.slice( 2 );
const dryRun = args.includes( '--dry-run' );
const target = args.find( ( arg ) => ! arg.startsWith( '--' ) );

if ( ! target || ! fs.existsSync( path.join( target, '.brand-kit.json' ) ) ) {
	console.error( 'Usage: node bin/sync.mjs <product-dir> [--dry-run]\nThe product needs a .brand-kit.json; see docs/repository.md.' );
	process.exit( 1 );
}

const root = path.resolve( target );
const readJson = ( file ) => JSON.parse( fs.readFileSync( file, 'utf8' ) );
const exists = ( file ) => fs.existsSync( path.join( root, file ) );
const config = readJson( path.join( root, '.brand-kit.json' ) );
const platforms = readJson( path.join( toolsDir, 'templates/platforms.json' ) );
const platform = platforms[ config.platform ];

if ( ! platform ) {
	console.error( `Unknown platform "${ config.platform }". Use one of: ${ Object.keys( platforms ).join( ', ' ) }.` );
	process.exit( 1 );
}

function repoFromGit() {
	try {
		const url = execSync( 'git remote get-url origin', { cwd: root, stdio: [ 'ignore', 'pipe', 'ignore' ] } ).toString().trim();
		const match = url.match( /github\.com[:/](.+?)(?:\.git)?$/ );
		return match ? match[ 1 ] : null;
	} catch {
		return null;
	}
}

const repo = config.repo || repoFromGit() || `OWNER/${ path.basename( root ) }`;
const slug = config.slug || repo.split( '/' )[ 1 ];
const appId = config.appId || '';
const sub = ( value ) => ( value.includes( '{{appId}}' ) && ! appId ? '' : value.replace( /\{\{slug\}\}/g, slug ).replace( /\{\{appId\}\}/g, appId ) );
const storeUrl = sub( platform.storeUrl );
const supportUrl = sub( platform.supportUrl );
const support = supportUrl ? `[${ platform.supportName }](${ supportUrl })` : '';
const supportEmail = config.supportEmail || platform.supportEmail || '';
const email = supportEmail ? `[${ supportEmail }](mailto:${ supportEmail })` : '';
const issueLink = `open an [issue](https://github.com/${ repo }/issues/new/choose).`;
const vars = {
	name: config.name,
	slug,
	repo,
	owner: repo.split( '/' )[ 0 ],
	host: platform.host,
	hostVersion: platform.hostVersion,
	storeLatest: storeUrl ? `, which is the version available on [${ platform.store }](${ storeUrl })` : '',
	supportOr: supportUrl ? `, or the ${ platform.supportName }` : ', or discussions',
	supportLine: support ? ` For questions and help, use the ${ support }.` : ( email ? ` For questions and help, email ${ email }.` : '' ),
	supportHelp: support ? `use the ${ support }.` : ( email ? `email ${ email }.` : issueLink ),
	contactLinks: supportUrl ? `contact_links:\n  - name: ${ platform.supportName[ 0 ].toUpperCase() + platform.supportName.slice( 1 ) }\n    url: ${ supportUrl }\n    about: Questions and help.` : '',
	contact: config.contactUrl ? `the [contact form](${ config.contactUrl })` : ( email || `[GitHub](https://github.com/${ repo })` ),
	// Private repositories can't use GitHub's private vulnerability reporting.
	reportVia: config.private && email ? `by email to ${ email }` : `through [GitHub's private vulnerability reporting](https://github.com/${ repo }/security/advisories/new)`,
	replyLine: config.private && email
		? "You'll get a reply by email. Once a fix is released, it's announced with credit to you, unless you'd rather stay anonymous."
		: "You'll get a reply in the advisory. Once a fix is released, the advisory is published with credit to you, unless you'd rather stay anonymous.",
	bugsVia: config.private && email ? `email ${ email }.` : issueLink,
	codeowners: config.codeowners || `@${ repo.split( '/' )[ 0 ] }`,
	appId,
	flutterVersion: config.flutterVersion || '',
	supportEmail,
	privacyUrl: config.privacyUrl || platform.privacyUrl || '',
	storeUrl,
	description: config.description || '',
	tagline: config.tagline || '',
	year: String( new Date().getFullYear() ),
	author: config.author?.name || repo.split( '/' )[ 0 ],
};
const fill = ( content ) => content.replace( /\{\{(\w+)\}\}/g, ( match, key ) => ( key in vars ? vars[ key ] : match ) );

const changes = { created: [], kept: [] };
function create( file, content ) {
	if ( exists( file ) ) {
		changes.kept.push( file );
		return;
	}
	changes.created.push( file );
	if ( ! dryRun ) {
		fs.mkdirSync( path.dirname( path.join( root, file ) ), { recursive: true } );
		fs.writeFileSync( path.join( root, file ), content.replace( /\n+$/, '\n' ) );
	}
}

function listFiles( dir, base = dir ) {
	return fs.readdirSync( dir, { withFileTypes: true } ).flatMap( ( entry ) => {
		const full = path.join( dir, entry.name );
		return entry.isDirectory() ? listFiles( full, base ) : [ path.relative( base, full ) ];
	} );
}

// Community files; ACCESSIBILITY.md only for products with an interface.
// templates/<platform> replaces seed files of the same name and adds its own.
const templates = new Map();
for ( const dir of [ 'seed', config.platform ] ) {
	const full = path.join( toolsDir, 'templates', dir );
	if ( fs.existsSync( full ) && fs.statSync( full ).isDirectory() ) {
		listFiles( full ).forEach( ( file ) => templates.set( file, path.join( full, file ) ) );
	}
}
for ( const [ file, source ] of templates ) {
	if ( 'ACCESSIBILITY.md' === file && ! platform.ui ) {
		continue;
	}
	create( file, fill( fs.readFileSync( source, 'utf8' ) ) );
}

// Dependabot, for the package managers found in the product.
const ecosystems = [
	[ 'github-actions', '.github/workflows' ],
	[ 'composer', 'composer.json' ],
	[ 'npm', 'package.json' ],
	[ 'pub', 'pubspec.yaml' ],
].filter( ( [ , file ] ) => exists( file ) );
if ( ecosystems.length ) {
	const updates = ecosystems.map( ( [ name ] ) => `  - package-ecosystem: ${ name }\n    directory: /\n    schedule:\n      interval: weekly\n    labels: [ dependencies ]` ).join( '\n' );
	create( '.github/dependabot.yml', `# Weekly dependency updates (brand-kit).\nversion: 2\nupdates:\n${ updates }\n` );
}

// LICENSE, unless the product already has one under any common name.
const license = config.license || platform.license;
const licenseNames = [ 'LICENSE', 'LICENSE.md', 'LICENSE.txt', 'license.txt', 'COPYING' ];
if ( license && ! licenseNames.some( exists ) ) {
	create( 'LICENSE', fill( fs.readFileSync( path.join( toolsDir, 'licenses', `${ license }.txt` ), 'utf8' ) ) );
}

// Image sources stay out of zips built with `git archive`.
if ( platform.exportIgnore ) {
	const current = exists( '.gitattributes' ) ? fs.readFileSync( path.join( root, '.gitattributes' ), 'utf8' ) : '';
	if ( ! /^\/?design\s+export-ignore/m.test( current ) ) {
		changes.created.push( '.gitattributes (design export-ignore)' );
		if ( ! dryRun ) {
			const prefix = current && ! current.endsWith( '\n' ) ? current + '\n' : current;
			fs.writeFileSync( path.join( root, '.gitattributes' ), `${ prefix }${ prefix ? '\n' : '' }# Image sources (brand-kit).\ndesign             export-ignore\n` );
		}
	}
}

console.log( `${ dryRun ? 'Dry run for' : 'Synced' } ${ config.name } (${ root })\n` );
if ( changes.created.length ) {
	console.log( `Created:\n${ changes.created.map( ( file ) => `  ${ file }` ).join( '\n' ) }\n` );
}
if ( changes.kept.length ) {
	console.log( `Kept (already present):\n${ changes.kept.map( ( file ) => `  ${ file }` ).join( '\n' ) }\n` );
}
