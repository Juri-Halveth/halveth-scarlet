// Local v1 saves used short display IDs. These FNV-1a tags support lookup
// without publishing a list of names. They do not provide confidentiality.
// Only the caller's current registry determines which IDs are allowed.
const previous = new Map([
  ['26cb2782684914c6', 'handoff'],
  ['acee0b2853de29db', 'worklog'],
  ['c30af418f069fe45', 'recordid'],
  ['e6f098190519d58b', 'localrule'],
  ['f345e6492a02e70e', 'focusview'],
  ['9de4bdbca9798a78', 'traceview'],
  ['7f406360534529ef', 'plaintext'],
  ['c460b1ba8e14c3a5', 'toolview'],
  ['da5bf1a2a79adec6', 'earlysignal'],
  ['a3b3f01ff114e632', 'relationview'],
  ['1e547fef2e9f8952', 'timeview'],
  ['aad71a78f030981c', 'geometryview'],
  ['bf52adad6955854d', 'flowview'],
  ['1f3b49a2ce7edbbe', 'balanceview'],
  ['07f4421917563ec4', 'signalrest'],
  ['0192f1d72bc23c88', 'contextview'],
  ['41cbaa0367321907', 'transformationview'],
  ['6875c8e395ee0984', 'openview'],
  ['eb1a57ddf834a5f7', 'viewpoint'],
  ['da21eda2a7695fb3', 'netview'],
  ['da5db3bbb37899bc', 'externalview'],
  ['43932700edf8f651', 'fictionview'],
  ['12726b191dcc2cff', 'archive01'],
  ['124a69191daad785', 'archive02'],
  ['458480193a784d8e', 'archive03'],
  ['095d4a18bf7acfd0', 'archive04'],
  ['1a138e1921d434a0', 'archive05'],
  ['f9e6dfef197c1f40', 'archive06'],
  ['08f11bbab4b50ae2', 'archive07'],
  ['2d48f618d42f205c', 'imageview'],
  ['09965518bfaaa7c8', 'archive08'],
  ['a3b3ec1ff114df66', 'reserve01'],
  ['4e2e8a18e65266a4', 'reserve02'],
  ['719a08208f1345de', 'reserve03'],
  ['eaf17dddf811e175', 'goalview'],
]);

function fingerprint(id) {
  let tag = 0xcbf29ce484222325n;
  for (const letter of id) {
    tag = BigInt.asUintN(64, (tag ^ BigInt(letter.charCodeAt(0))) * 0x100000001b3n);
  }
  return tag.toString(16).padStart(16, '0');
}

export function currentId(id, ids) {
  if (typeof id !== 'string' || ids.has(id) || !/^[a-z]{2,8}$/.test(id)) return id;
  const candidate = previous.get(fingerprint(id));
  return candidate && ids.has(candidate) ? candidate : id;
}
