import { JOINTS, place, type Pose } from '../src/body'; import { weightAt, type Sinew } from '../src/sinew'; import { stands } from '../src/world';
const S = (t: string): Sinew[] => t.split(' ').filter(Boolean).map((x) => { const [from, to] = x.split('-'); return { from, to }; });
const all = 'heel-shinB thighF-shinF sit-shinB sacrum-thighB sacrum-ribB hipF-ribF blade-nape collar-jaw collar-armF blade-armB armF-foreF armB-elbowB hipF-thighF toe-shinM';
const P: Record<string, [Pose, string[]]> = {
  upright: [{ neck: -0.05, waist: -0.03, knee: 0.0 }, ['', 'heel-shinB', 'heel-shinB blade-nape sacrum-ribB', 'heel-shinB blade-nape sacrum-ribB sacrum-thighB', all]],
  bentKnee: [{ ankle: -0.35, knee: 0.7, hip: -0.5, waist: -0.1, neck: 0.1, shoulder: 0.3, elbow: 0.4 }, ['', 'heel-shinB thighF-shinF sacrum-thighB sacrum-ribB blade-nape', 'heel-shinB thighF-shinF sacrum-thighB sacrum-ribB blade-nape collar-armF armF-foreF', all]],
  hands: [{ ankle: 0, waist: 0.05, neck: 0.3, shoulder: 2.2, elbow: 0.5 }, ['heel-shinB sacrum-ribB sacrum-thighB', 'heel-shinB sacrum-ribB sacrum-thighB collar-jaw collar-armF armF-foreF', all]],
  bow: [{ ankle: 0.18, knee: 0, hip: -1.3, waist: -0.3, neck: 0.1, shoulder: 1.2, elbow: 0.2 }, ['', 'sit-shinB sacrum-ribB blade-nape', 'heel-shinB sit-shinB sacrum-ribB blade-nape', all]],
};
for (const [n, [p, tries]] of Object.entries(P)) { console.log('\n' + n, 'weight', weightAt(place(p)).map((x, i) => JOINTS[i].id + ':' + x.toFixed(1)).join(' ')); for (const t of tries) { const t0 = performance.now(), r = stands(p, S(t)); console.log('  ', r.ok ? 'STANDS' : 'falls ', r.t.toFixed(2), r.worst.joint, r.worst.most.toFixed(2), 'tilt', r.tilt.toFixed(2), '|', t || '(none)', '| pull', r.pull.map((x) => x.toFixed(0)).join(','), '| miss', r.miss.map((x) => x.toFixed(1)).join(','), (performance.now() - t0).toFixed(0) + 'ms'); } }
