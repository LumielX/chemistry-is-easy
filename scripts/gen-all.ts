/**
 * Runs every code generator before dev/build/test/typecheck so generated files
 * (theme CSS, chapter index) can never drift from their sources.
 * Each generator is a side-effect import; add new ones in dependency order.
 */
import './gen-theme-css';
import './gen-content-index';
