import * as THREE_NS from 'three-legacy/build/three.module.js';

const THREE = globalThis.THREE || Object.assign({}, THREE_NS);
globalThis.THREE = THREE;

export default THREE;
