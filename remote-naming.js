/**
 * Reads remote.config.json and derives all naming conventions automatically.
 * Used by federation.config.js, angular.json setup, and the element definition.
 */
const config = require('./remote.config.json');

const remoteName = config.remoteName; // e.g. "mfeStarter"
const port = config.port || 4200;

// mfeStarter → mfe-starter
function toKebab(str) {
  return str
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .replace(/([a-zA-Z])(\d)/g, '$1-$2')
    .toLowerCase();
}

// mfeStarter → Starter (strip mfe prefix, then title-case with spaces)
function toDisplayName(str) {
  const stripped = str.replace(/^mfe/i, '');
  return stripped
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/([a-zA-Z])(\d)/g, '$1 $2')
    .replace(/^./, c => c.toUpperCase());
}

const kebab = toKebab(remoteName);                          // mfe-starter
const elementName = kebab + '-element';                      // mfe-starter-element
const defineFunctionName = 'define' + remoteName.charAt(0).toUpperCase() + remoteName.slice(1) + 'Element'; // defineMfeStarterElement

module.exports = {
  remoteName,
  port,
  kebab,
  elementName,
  defineFunctionName,
  displayName: toDisplayName(remoteName),
};
