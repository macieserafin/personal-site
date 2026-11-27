// the plugin itself, not its name: Turbopack cannot resolve a relative path given as a string
import pxToRem from './postcss/px-to-rem.cjs';

const config = {
  plugins: [pxToRem()],
};

export default config;
