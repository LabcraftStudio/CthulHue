/*
 * CthulHue support towers (LabTowers)
 *
 * PETG as support interface for PLA prints cleanly, but Bambu Studio's single prime tower then stacks
 * PETG on PLA and the tower comes apart. This module replaces the prime tower with a sacrificial
 * "Eldritch tower" exported with the model (or, as an option, a color tower plus a separate PETG tower):
 *   - PLA, primed with each filament the model prints at that height, and only those (it narrows as
 *     colors drop out going up);
 *   - a PETG core from the plate up to the last PETG layer: PETG always sits on PETG, and no PLA is ever
 *     printed on top of it (the tower is hollow above the core);
 *   - stripes (default): a rectangle of plain box parts, one straight stripe per color, the PETG core in
 *     the middle walled in by non-silk PLA; or round: painted wedges around a PETG modifier core, with a
 *     flared base when tall.
 * Tested on Sarah's prints, 2026-12-06 to 12-13: the split 150% Stitch topper printed on both plates
 * with the stripe tower. Against Bambu's own prime tower (both with PETG interface) the 150% Stitch
 * sliced 2 h 17 min faster with 112 g less filament.
 * Bambu Studio orders objects within a layer by a fixed nearest-neighbour chain through the object
 * centres, starting from its front-right end, so the tower goes front-right of the model and prints
 * first in every color run.
 *
 * Self-contained on purpose: needs only LabCore (encodePaint, build3MF).
 * Works in the browser (window.LabTowers) and in Node (module.exports).
 */
(function (root) {
  'use strict';

  // Sarah's "Bambu PETG Basic @BBL H3C - Support" filament values (from her Pikapool project, Bambu
  // Studio 2.9.2.62, H3C, 2 extruder variants per filament). Written over the chosen PETG slot.
  const PETG_PRESET = {"activate_air_filtration":["0"],"additional_cooling_fan_speed":["10"],"additional_fan_full_speed_layer":["0"],"chamber_temperatures":["0"],"circle_compensation_speed":["200"],"close_additional_fan_first_x_layers":["3"],"close_fan_the_first_x_layers":["3"],"close_optional_fan_first_x_layers":["1"],"complete_print_exhaust_fan_speed":["70"],"cool_plate_temp":["0"],"cool_plate_temp_initial_layer":["0"],"cooling_perimeter_transition_distance":["10"],"cooling_slowdown_logic":["uniform_cooling"],"counter_coef_1":["0"],"counter_coef_2":["0.008"],"counter_coef_3":["-0.041"],"counter_limit_max":["0.033"],"counter_limit_min":["-0.035"],"diameter_limit":["50"],"during_print_exhaust_fan_speed":["70"],"enable_overhang_bridge_fan":["1"],"enable_pressure_advance":["0"],"eng_plate_temp":["70"],"eng_plate_temp_initial_layer":["70"],"fan_cooling_layer_time":["30"],"fan_max_speed":["60"],"fan_min_speed":["20"],"filament_adaptive_volumetric_speed":["0","0"],"filament_adhesiveness_category":["300"],"filament_bridge_speed":["25","25"],"filament_change_length":["5"],"filament_change_length_nc":["0"],"filament_cooling_before_tower":["0","0"],"filament_cost":["13.99"],"filament_density":["1.25"],"filament_deretraction_speed":["nil","nil"],"filament_dev_ams_drying_ams_limitations":["1","0","2","3"],"filament_dev_ams_drying_heat_distortion_temperature":["75","75","70","70"],"filament_dev_ams_drying_temperature":["65","65","55","55","65","65","65","65"],"filament_dev_ams_drying_time":["12","12","12","12","12","12","12","12"],"filament_dev_chamber_drying_bed_temperature":["80"],"filament_dev_chamber_drying_time":["12"],"filament_dev_drying_cooling_temperature":["55"],"filament_dev_drying_softening_temperature":["60","60","75","75"],"filament_diameter":["1.75"],"filament_diameter_map":["0.4"],"filament_enable_overhang_speed":["1","1"],"filament_end_gcode":["; filament end gcode \n"],"filament_extruder_compatibility":["0"],"filament_flow_ratio":["0.95","0.95"],"filament_flush_temp":["0","0"],"filament_flush_temp_fast":["0","0"],"filament_flush_volumetric_speed":["0","0"],"filament_idle_travel_cooling_enabled":["0"],"filament_ids":["GFG00"],"filament_is_support":["0"],"filament_long_retractions_when_cut":["0","0"],"filament_max_volumetric_speed":["10","21"],"filament_metal_stickiness":["High"],"filament_minimal_purge_on_wipe_tower":["15"],"filament_overhang_1_4_speed":["0","0"],"filament_overhang_2_4_speed":["50","50"],"filament_overhang_3_4_speed":["30","30"],"filament_overhang_4_4_speed":["10","10"],"filament_overhang_totally_speed":["10","10"],"filament_pre_cooling_temperature":["0","0"],"filament_pre_cooling_temperature_nc":["0","0"],"filament_pre_heating_enabled":["1"],"filament_preheat_temperature_delta":["10","10"],"filament_prime_tower_speed_factor_curve":["0.5,1"],"filament_prime_volume":["30"],"filament_prime_volume_nc":["60"],"filament_printable":["3"],"filament_ramming_travel_time":["0","0"],"filament_ramming_travel_time_nc":["0","0"],"filament_ramming_volumetric_speed":["-1","-1"],"filament_ramming_volumetric_speed_nc":["-1","-1"],"filament_retract_before_wipe":["nil","nil"],"filament_retract_length_nc":["14","14"],"filament_retract_length_toolchange":["nil","nil"],"filament_retract_restart_extra":["nil","nil"],"filament_retract_restart_extra_toolchange":["nil","nil"],"filament_retract_when_changing_layer":["nil","nil"],"filament_retraction_distances_when_cut":["10","10"],"filament_retraction_length":["0.4","0.4"],"filament_retraction_minimum_travel":["nil","nil"],"filament_retraction_speed":["nil","nil"],"filament_scarf_gap":["0%"],"filament_scarf_height":["10%"],"filament_scarf_length":["10"],"filament_scarf_seam_type":["none"],"filament_settings_id":["Bambu PETG Basic @BBL H3C - Support"],"filament_shrink":["100%"],"filament_soluble":["0"],"filament_start_gcode":["; filament start gcode\n"],"filament_tower_interface_pre_extrusion_dist":["10"],"filament_tower_interface_pre_extrusion_length":["0"],"filament_tower_interface_print_temp":["-1"],"filament_tower_interface_purge_volume":["20"],"filament_tower_ironing_area":["4"],"filament_type":["PETG"],"filament_velocity_adaptation_factor":["1"],"filament_vendor":["Bambu Lab"],"filament_wipe":["1","1"],"filament_wipe_distance":["2","2"],"filament_z_hop":["nil","nil"],"filament_z_hop_types":["Spiral Lift","Spiral Lift"],"fins_extrude_safe_temp":["71"],"first_x_layer_fan_speed":["0"],"first_x_layer_optional_fan_speed":["0"],"first_x_layer_part_fan_speed":["0"],"flush_volumes_vector":["140","140"],"full_fan_speed_layer":["0"],"hole_coef_1":["0"],"hole_coef_2":["-0.008"],"hole_coef_3":["0.23415"],"hole_limit_max":["0.22"],"hole_limit_min":["0.088"],"hot_plate_temp":["60"],"hot_plate_temp_initial_layer":["60"],"impact_strength_z":["13.6"],"ironing_fan_speed":["-1"],"long_retractions_when_ec":["0","0"],"min_temperature_when_ec":["0"],"no_slow_down_for_cooling_on_outwalls":["0"],"nozzle_temperature":["255","265"],"nozzle_temperature_initial_layer":["245","255"],"nozzle_temperature_range_high":["270"],"nozzle_temperature_range_low":["230"],"optional_cooling_fan_speed":["10"],"optional_fan_full_speed_layer":["0"],"overhang_fan_speed":["50"],"overhang_fan_threshold":["10%"],"overhang_threshold_participating_cooling":["95%"],"override_process_overhang_speed":["0","0"],"pre_start_fan_time":["0"],"pressure_advance":["0.02"],"reduce_fan_stop_start_freq":["1"],"required_nozzle_HRC":["3"],"retraction_distances_when_ec":["10","10"],"slow_down_for_layer_cooling":["1"],"slow_down_layer_time":["12"],"slow_down_min_speed":["10","10"],"supertack_plate_temp":["60"],"supertack_plate_temp_initial_layer":["60"],"temperature_vitrification":["55"],"textured_plate_temp":["60"],"textured_plate_temp_initial_layer":["60"],"volumetric_speed_coefficients":["0 0 0 0 0 0","0 0 0 0 0 0"]};
  const PETG_DIFF = 'filament_max_volumetric_speed;hot_plate_temp;hot_plate_temp_initial_layer;textured_plate_temp;textured_plate_temp_initial_layer';
  PETG_PRESET.filament_settings_id = PETG_PRESET.filament_settings_id.map(() => 'Bambu PETG Basic @BBL H3C');

  const DEFAULTS = {
    layerHeight: 0.16,
    interfaceLayers: 3,
    thresholdAngle: 25,     // support threshold angle (degrees from horizontal), as in Sarah's file
    primeColor: 20,         // mm³ primed per color per layer on the color tower
    primePetg: 30,          // mm³ per layer of PETG (was 12; Bambu primes 30 per change and the 12 mm³ core blobbed, 2026-12-09)
    petgFull: false,        // PETG tower to the model's full height instead of the highest overhang
    margin: 0.1,            // mm of extra color above/below (one height bin, for rounding at layer edges)
    topShell: 1,            // mm a painted top surface reaches down (top shell); set from the project
    bottomShell: 0.6,       // mm a painted bottom surface reaches up (bottom shell)
    gap: 12,                // mm between model, PETG tower and color tower (room for brims)
    bin: 0.1,               // mm height resolution for the color map
  };

  function bbox(verts) {
    let minX = 1e9, minY = 1e9, minZ = 1e9, maxX = -1e9, maxY = -1e9, maxZ = -1e9;
    for (let i = 0; i < verts.length; i += 3) {
      const x = verts[i], y = verts[i + 1], z = verts[i + 2];
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
      if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
    }
    return { minX, minY, minZ, maxX, maxY, maxZ };
  }

  /**
   * Look at the painted model: which filaments are on it at each height, where the supported overhangs
   * are, and how big the towers need to be.
   * @param {{verts, tris, paint}} mesh Paint = 1-based slots, 0 = unpainted (prints in slot 1).
   * @param {object} o Options (see DEFAULTS) plus petgSlot.
   */
  function analyze(mesh, o) {
    o = Object.assign({}, DEFAULTS, o || {});
    const { verts, tris, paint } = mesh;
    const bb = bbox(verts), H = bb.maxZ - bb.minZ;
    const nb = Math.max(1, Math.ceil(H / o.bin) + 1);
    const present = new Map(); // slot -> Uint8Array(nb)
    const base = o.baseSlot || 1; // filament of the model's insides and the tower's base sector
    const cosT = Math.cos(o.thresholdAngle * Math.PI / 180);
    const over = []; // [zTop, projected area]
    let overArea = 0, petgPainted = 0;
    const nT = tris.length / 3;
    for (let t = 0; t < nT; t++) {
      const a = tris[t * 3] * 3, b = tris[t * 3 + 1] * 3, c = tris[t * 3 + 2] * 3;
      const az = verts[a + 2] - bb.minZ, bz = verts[b + 2] - bb.minZ, cz = verts[c + 2] - bb.minZ;
      const zlo = Math.min(az, bz, cz), zhi = Math.max(az, bz, cz);
      const slot = paint[t] || base;
      if (slot === o.petgSlot) petgPainted++;
      {
        let arr = present.get(slot);
        if (!arr) present.set(slot, arr = new Uint8Array(nb));
        // a painted face that is mostly flat colors the solid shell layers next to it: top faces reach
        // down by the top shell, bottom faces up by the bottom shell. Other faces only their own height.
        const nz0 = (verts[b] - verts[a]) * (verts[c + 1] - verts[a + 1]) - (verts[b + 1] - verts[a + 1]) * (verts[c] - verts[a]);
        const nl = Math.hypot((verts[b + 1] - verts[a + 1]) * (cz - az) - (bz - az) * (verts[c + 1] - verts[a + 1]), (bz - az) * (verts[c] - verts[a]) - (verts[b] - verts[a]) * (cz - az), nz0) || 1;
        const fz = nz0 / nl;
        const lo = fz > 0.5 ? zlo - o.topShell : zlo, hi = fz < -0.5 ? zhi + o.bottomShell : zhi;
        const b0 = Math.max(0, Math.floor(lo / o.bin)), b1 = Math.min(nb - 1, Math.floor(hi / o.bin));
        for (let k = b0; k <= b1; k++) arr[k] = 1;
      }
      // overhang test (face normal)
      const ux = verts[b] - verts[a], uy = verts[b + 1] - verts[a + 1], uz = bz - az;
      const vx = verts[c] - verts[a], vy = verts[c + 1] - verts[a + 1], vz = cz - az;
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const len = Math.hypot(nx, ny, nz);
      if (len < 1e-12) continue;
      if (-nz / len > cosT && zlo > 0.3) {
        const proj = -nz / 2; // projected (xy) area
        over.push([zhi, proj]); overArea += proj;
      }
    }
    // highest overhang, ignoring the top 2 mm² of specks
    over.sort((p, q) => q[0] - p[0]);
    let acc = 0, overTop = 0;
    for (const [z, ar] of over) { acc += ar; if (acc >= 2) { overTop = z; break; } }

    // grow each color by the margin
    const m = Math.ceil(o.margin / o.bin);
    for (const [slot, arr] of present) {
      const g = new Uint8Array(nb);
      for (let k = 0; k < nb; k++) if (arr[k]) for (let j = Math.max(0, k - m); j <= Math.min(nb - 1, k + m); j++) g[j] = 1;
      present.set(slot, g);
    }
    const slots = [...present.keys()].sort((p, q) => p - q);
    // bands of bins with the same set of colors
    const bands = [];
    let lastSet = null;
    for (let k = 0; k < nb; k++) {
      let set = slots.filter(s => present.get(s)[k]);
      if (!set.length) set = lastSet || [base];
      lastSet = set;
      const key = set.join(',');
      const last = bands[bands.length - 1];
      if (last && last.key === key) last.z1 = Math.min(H, (k + 1) * o.bin);
      else bands.push({ key, set, z0: k * o.bin, z1: Math.min(H, (k + 1) * o.bin) });
    }
    // columns: a color keeps its wedge while it stays active
    let cols = 0, prev = new Map();
    for (const band of bands) {
      const cur = new Map(), used = new Set();
      for (const s of band.set) if (prev.has(s)) { cur.set(s, prev.get(s)); used.add(prev.get(s)); }
      for (const s of band.set) if (!cur.has(s)) { let c = 0; while (used.has(c)) c++; cur.set(s, c); used.add(c); }
      band.cols = cur; cols = Math.max(cols, used.size ? Math.max(...used) + 1 : 0);
      prev = cur;
    }
    // the tower is needed up to the last height with a color change: two or more filaments on a
    // layer, a mix (its parts alternate layer by layer), or a change to a different single color
    const mixed = o.mixed || [];
    const isMix = s => mixed[s - 1] === '1' || mixed[s - 1] === 1 || mixed[s - 1] === true;
    let colorTop = 0;
    for (let i = 0; i < bands.length; i++) {
      const b = bands[i], next = bands[i + 1];
      if (b.set.length > 1 || b.set.some(isMix) || (next && next.key !== b.key)) colorTop = b.z1;
    }
    colorTop = Math.min(H, colorTop + o.margin);

    const petgTop = o.petgHeight > 0 ? Math.min(H, o.petgHeight) : o.petgFull ? H : over.length ? Math.min(H, overTop + 1) : Math.min(H, 5);
    colorTop = Math.max(colorTop, petgTop, 5);
    const lh = o.layerHeight;
    const sectors = Math.max(1, cols); // one wedge per filament that can share a layer
    const rColor = Math.max(8, Math.sqrt(sectors * (o.primeColor / lh) / Math.PI));
    const rPetg = Math.max(5, Math.sqrt((o.primePetg / lh) / Math.PI));
    // suggestion for top interface layers from the supported area (cm²)
    const cm2 = overArea / 100;
    const suggest = cm2 > 30 ? 2 : cm2 > 10 ? 3 : cm2 > 3 ? 4 : 5;
    return {
      height: H, bbox: bb, bands, cols, sectors, maxPerLayer: cols + 1, colorSlots: slots,
      colorTop, petgTop, overTop, overArea: cm2, suggestInterface: suggest,
      rColor, rPetg, petgPainted, topBand: bands.length ? bands[bands.length - 1].set : [], hasOverhang: over.length > 0, baseSlot: base, opts: o,
    };
  }

  // ---------- tower meshes ----------
  function ring(n, r, z, V, phase) {
    const idx = [];
    for (let i = 0; i < n; i++) {
      const a = phase + i / n * 2 * Math.PI;
      idx.push(V.length / 3); V.push(r * Math.cos(a), r * Math.sin(a), z);
    }
    return idx;
  }
  /** Cylinder from z 0 to the last cut, split at `cuts`; paintFor(bandIndex, segment) gives the slot. */
  function cylinder(r, cuts, n, paintFor, plainBottom) {
    const V = [], F = [], P = [];
    const rings = cuts.map(z => ring(n, r, z, V, -Math.PI / 4));
    for (let j = 0; j + 1 < rings.length; j++) {
      const lo = rings[j], hi = rings[j + 1];
      for (let i = 0; i < n; i++) {
        const i2 = (i + 1) % n, s = paintFor ? paintFor(j, i) : 0;
        F.push(lo[i], lo[i2], hi[i2]); P.push(s);
        F.push(lo[i], hi[i2], hi[i]); P.push(s);
      }
    }
    const cb = V.length / 3; V.push(0, 0, cuts[0]);
    const ct = V.length / 3; V.push(0, 0, cuts[cuts.length - 1]);
    const bot = rings[0], top = rings[rings.length - 1];
    for (let i = 0; i < n; i++) {
      const i2 = (i + 1) % n;
      F.push(cb, bot[i2], bot[i]); P.push(paintFor && !plainBottom ? paintFor(0, i) : 0);
      F.push(ct, top[i], top[i2]); P.push(paintFor ? paintFor(rings.length - 2, i) : 0);
    }
    return { verts: V, tris: F, paint: P };
  }

  /**
   * Eldritch tower profile. Each band of heights gets one wedge per color the model prints there, each
   * wedge big enough for one priming (primeColor mm³ per layer). The tower can only narrow going up (no
   * overhangs), so a band is as wide as the widest band above it; it narrows near the top as colors drop out.
   * (2026-12-07: a fixed 7-wedge tower at full width to 265 mm on the 150% Stitch weighed 163 g more and
   * took 5.6 h longer than Bambu's own prime tower; with only 2 colors left near the top, 7 wedges primed
   * each color 3-4 times per layer.)
   * Optional flared base: radius rBase at the plate, narrowing in a straight line to the tower over hFlare.
   * @returns {{ivs: [{z0, z1, rb, rt, set}], rMax, rAtTop}} intervals from the plate to the tower top.
   */
  function towerProfile(an, o, hTop, rCore) {
    const top = an.colorTop, per = o.primeColor / o.layerHeight;
    const bands = an.bands.filter(b => b.z0 < top - 1e-6).map(b => ({ z0: b.z0, z1: Math.min(b.z1, top), set: b.set.length ? b.set.slice() : [an.baseSlot || 1] }));
    if (bands.length && bands[bands.length - 1].z1 < top) bands[bands.length - 1].z1 = top;
    const need = bands.map(b => Math.max(rCore + 4, Math.sqrt(b.set.length * per / Math.PI + rCore * rCore)));
    for (let j = need.length - 2; j >= 0; j--) need[j] = Math.max(need[j], need[j + 1]);
    const rMax = need.length ? need[0] : rCore + 4;
    const rB = an.rBase || 0, hF = rB ? Math.min(an.hFlare || 30, top / 2) : 0;
    const flare = z => rMax + (rB - rMax) * (1 - z / hF);
    const cs = new Set([0, top]); for (const b of bands) { cs.add(b.z0); cs.add(b.z1); }
    if (hTop > 0 && hTop < top) cs.add(hTop);
    if (hF > 0) cs.add(hF);
    const cuts = [...cs].filter(z => z >= 0 && z <= top).sort((x, y) => x - y);
    const ivs = [];
    for (let j = 0; j + 1 < cuts.length; j++) {
      const z0 = cuts[j], z1 = cuts[j + 1], mid = (z0 + z1) / 2;
      if (z1 - z0 < 1e-6) continue;
      let k = bands.findIndex(b => mid < b.z1); if (k < 0) k = bands.length - 1;
      const r = need[k];
      ivs.push({ z0, z1, rb: z1 <= hF + 1e-9 ? flare(z0) : r, rt: z1 <= hF + 1e-9 ? flare(z1) : r, set: bands[k].set });
    }
    let rAtTop = rMax; for (const iv of ivs) if (iv.z0 < hTop) rAtTop = iv.rt;
    return { ivs, rMax, rAtTop };
  }

  /**
   * Eldritch tower body from towerProfile: solid up to hTop (the top of the PETG core), a tube with an
   * rCore hole above it. Nothing PLA sits on top of the PETG core: on the Stitch print (2026-12-07) the solid
   * PLA printed over the core came out lumpy, and about 7 layers above the core the nozzle knocked the
   * 120 mm tower off the bed. The hole's floor is unpainted, so its top shells stay PETG (inside the core
   * modifier); walls, ledges and the ring top are painted like the wedges.
   */
  function hollowTowerMesh(prof, hTop, rCore) {
    const n = 120, ivs = prof.ivs, V = [], F = [], P = [];
    const tri = (a, b, c, sl) => { F.push(a, b, c); P.push(sl); };
    const col = (iv, i) => iv.set[Math.min(iv.set.length - 1, Math.floor((i + 0.5) * iv.set.length / n))];
    const rg = (r, z) => ring(n, r, z, V, -Math.PI / 4);
    const annulus = (big, small, iv) => { for (let i = 0; i < n; i++) { const i2 = (i + 1) % n, sl = col(iv, i); tri(big[i], big[i2], small[i2], sl); tri(big[i], small[i2], small[i], sl); } };
    let prevTop = null, prevIv = null, holeFloorDone = false, lastInner = null;
    const cb = V.length / 3; V.push(0, 0, 0);
    for (const iv of ivs) {
      const lo = prevTop && Math.abs(prevIv.rt - iv.rb) < 1e-6 ? prevTop : rg(iv.rb, iv.z0);
      if (prevTop && lo !== prevTop) annulus(prevTop, lo, prevIv);   // ledge where the tower narrows
      if (!prevTop) for (let i = 0; i < n; i++) tri(cb, lo[(i + 1) % n], lo[i], 0); // bottom, unpainted (see build)
      const hi = rg(iv.rt, iv.z1);
      for (let i = 0; i < n; i++) { const i2 = (i + 1) % n, sl = col(iv, i); tri(lo[i], lo[i2], hi[i2], sl); tri(lo[i], hi[i2], hi[i], sl); }
      if (iv.z0 >= hTop - 1e-9) {
        const a = lastInner || rg(rCore, iv.z0), b = rg(rCore, iv.z1);
        if (!holeFloorDone) { const cf = V.length / 3; V.push(0, 0, iv.z0); for (let i = 0; i < n; i++) tri(cf, a[i], a[(i + 1) % n], 0); holeFloorDone = true; }
        for (let i = 0; i < n; i++) { const i2 = (i + 1) % n, sl = col(iv, i); tri(a[i2], a[i], b[i], sl); tri(a[i2], b[i], b[i2], sl); }
        lastInner = b;
      }
      prevTop = hi; prevIv = iv;
    }
    if (lastInner) annulus(prevTop, lastInner, prevIv);                 // ring top
    else { const ct = V.length / 3; V.push(0, 0, prevIv.z1); for (let i = 0; i < n; i++) { const i2 = (i + 1) % n; tri(ct, prevTop[i], prevTop[i2], col(prevIv, i)); } }
    return { verts: V, tris: F, paint: P };
  }

  /**
   * PETG core modifier from the plate to zTop. It widens wherever the tower is wider than at the core's top
   * (flared base, wider bands lower down), because paint only reaches `depth` in from the outside and past
   * that a slicer would print the tower's own filament on every layer.
   */
  function coreMesh(prof, rCore, depth, zTop) {
    const n = 48, V = [], F = [], P = [];
    const rc = r => Math.max(rCore, r - depth - 0.4);
    const ivs = prof.ivs.filter(iv => iv.z0 < zTop - 1e-9).map(iv => ({ z0: iv.z0, z1: Math.min(iv.z1, zTop), rb: rc(iv.rb), rt: rc(iv.rt) }));
    let prev = null, prevR = 0;
    const cb = V.length / 3; V.push(0, 0, 0);
    for (const iv of ivs) {
      const lo = prev && Math.abs(prevR - iv.rb) < 1e-6 ? prev : ring(n, iv.rb, iv.z0, V, -Math.PI / 4);
      if (prev && lo !== prev) for (let i = 0; i < n; i++) { const i2 = (i + 1) % n; F.push(prev[i], prev[i2], lo[i2], prev[i], lo[i2], lo[i]); P.push(0, 0); }
      if (!prev) for (let i = 0; i < n; i++) { F.push(cb, lo[(i + 1) % n], lo[i]); P.push(0); }
      const hi = ring(n, iv.rt, iv.z1, V, -Math.PI / 4);
      for (let i = 0; i < n; i++) { const i2 = (i + 1) % n; F.push(lo[i], lo[i2], hi[i2], lo[i], hi[i2], hi[i]); P.push(0, 0); }
      prev = hi; prevR = iv.rt;
    }
    const ct = V.length / 3; V.push(0, 0, zTop);
    for (let i = 0; i < n; i++) { F.push(ct, prev[i], prev[(i + 1) % n]); P.push(0); }
    return { verts: V, tris: F, paint: P };
  }

  /** Closed box from x0..x1, y0..y1, z0..z1 (outward faces). */
  function boxMesh(x0, x1, y0, y1, z0, z1) {
    const V = [x0, y0, z0, x1, y0, z0, x1, y1, z0, x0, y1, z0, x0, y0, z1, x1, y0, z1, x1, y1, z1, x0, y1, z1];
    const F = [0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7];
    return { verts: V, tris: F, paint: new Array(12).fill(0) };
  }

  /**
   * Stripe Eldritch tower (2026-12-09 idea): a rectangle W wide, colors as stripes across it, built from plain
   * box parts each with its own filament (no paint, so no paint depth to tune). The PETG core is a box in the
   * middle with a PLA border strip on each long side; above the PETG height the core is simply left out, so the
   * slot stays empty and no PLA is printed on PETG. Colors never meet at a centre point (the wedge tower's blobs
   * gathered there). Each band gets one stripe per active color (primeColor mm³ per layer each); the two halves
   * can only shorten going up. Band edges are snapped to layer boundaries so no part edge sits on a slice plane.
   */
  function stripePlan(an, o, hTop, fillSlot) {
    const lh = o.layerHeight, per = o.primeColor / lh, petgA = o.primePetg / lh, t = o.stripeBorder || 4;  // PLA wall each side of the PETG core (2 mm let PETG strings reach the outside)
    const snap = z => Math.round(z / lh) * lh;
    const top = snap(an.colorTop);
    const bands = an.bands.filter(b => b.z0 < top - 1e-6).map(b => ({ z0: snap(b.z0), z1: Math.min(snap(b.z1), top), set: b.set.length ? b.set.slice() : [fillSlot] })).filter(b => b.z1 - b.z0 > 1e-6);
    if (bands.length) { bands[0].z0 = 0; bands[bands.length - 1].z1 = top; for (let j = 1; j < bands.length; j++) bands[j].z0 = bands[j - 1].z1; }
    const kMax = Math.max(1, ...bands.map(b => b.set.length));
    const W = o.stripeWidth || Math.max(20, Math.ceil(Math.sqrt(kMax * per + petgA)));
    const lc = per / W, p = petgA / (W - 2 * t);
    // half lengths needed per band, then the monotone envelope from the top down
    const nL = bands.map(b => Math.ceil(b.set.length / 2) * lc), nR = bands.map(b => Math.floor(b.set.length / 2) * lc);
    for (let j = bands.length - 2; j >= 0; j--) { nL[j] = Math.max(nL[j], nL[j + 1]); nR[j] = Math.max(nR[j], nR[j + 1]); }
    const Lmax = (nL[0] || 0) + (nR[0] || 0) + p;
    return { bands, W, lc, p, t, hTop: snap(hTop), top, nL, nR, Lmax, rHalf: Math.hypot(Lmax / 2, W / 2) };
  }
  function stripeParts(sp, o, fillSlot) {
    const parts = [], hw = sp.W / 2, hp = sp.p / 2;
    const add = (name, ext, x0, x1, y0, y1, z0, z1) => { if (x1 - x0 > 1e-6 && z1 - z0 > 1e-6) parts.push({ name, extruder: ext, mesh: boxMesh(x0, x1, y0, y1, z0, z1) }); };
    // middle: PETG core with PLA borders up to the PETG height, borders only above it
    add('PETG core', o.petgSlot, -hp, hp, -hw + sp.t, hw - sp.t, 0, sp.hTop);
    add('Border', fillSlot, -hp, hp, -hw, -hw + sp.t, 0, sp.top);
    add('Border', fillSlot, -hp, hp, hw - sp.t, hw, 0, sp.top);
    sp.bands.forEach((b, j) => {
      const k = b.set.length, kl = Math.ceil(k / 2), kr = k - kl;
      const left = b.set.slice(0, kl), right = b.set.slice(kl);
      // stretch stripes to fill each half (the half may be longer than this band needs)
      if (sp.nL[j] > 0) { const w = sp.nL[j] / Math.max(1, kl); left.forEach((sl, i) => add('Stripe', sl, -hp - (i + 1) * w, -hp - i * w, -hw, hw, b.z0, b.z1)); if (!kl) add('Stripe', fillSlot, -hp - sp.nL[j], -hp, -hw, hw, b.z0, b.z1); }
      if (sp.nR[j] > 0) { const w = sp.nR[j] / Math.max(1, kr); if (kr) right.forEach((sl, i) => add('Stripe', sl, hp + i * w, hp + (i + 1) * w, -hw, hw, b.z0, b.z1)); else add('Stripe', left[left.length - 1] || fillSlot, hp, hp + sp.nR[j], -hw, hw, b.z0, b.z1); }
    });
    return parts;
  }

  function colorTowerMesh(an, plainBottom) {
    const per = Math.max(2, Math.ceil(24 / an.sectors));
    const n = per * an.sectors;
    const bands = an.bands.filter(b => b.z0 < an.colorTop - 1e-6).map(b => Object.assign({}, b, { z1: Math.min(b.z1, an.colorTop) }));
    // merge bands too thin to matter? keep exact: each band is ≥ one bin
    const cuts = [0].concat(bands.map(b => b.z1));
    if (cuts[cuts.length - 1] < an.colorTop) cuts.push(an.colorTop);
    // every wedge is painted with a filament the model uses at that height: a color's own column, and
    // free columns shared out among the colors there, so the tower never adds a color the model doesn't
    const colorOf = bands.map(b => {
      const out = new Array(an.sectors).fill(0), act = [];
      for (const [s, c] of b.cols) { out[c] = s; act.push(s); }
      let k = 0;
      for (let c = 0; c < out.length; c++) if (!out[c] && act.length) out[c] = act[k++ % act.length];
      return out;
    });
    return cylinder(an.rColor, cuts, n, (j, i) => {
      const row = colorOf[Math.min(j, colorOf.length - 1)];
      return row ? row[Math.floor(i / per)] || 0 : 0;
    }, plainBottom);
  }
  /**
   * "Eldritch tower" (experimental): one painted PLA tower with a PETG pocket in its core, only on the
   * layers that print PETG. The PLA ring around the pocket is continuous, so the tower can't split at a
   * PETG layer, and PETG is only swapped in where the model needs it.
   * Built as stacked closed shells (solid between pockets, a tube around each pocket); their shared faces
   * sit on layer boundaries, so a slice plane never meets two shells. Returns { tower, pocket } meshes.
   * @param pockets [[z0, z1], ...] heights that print PETG, on layer boundaries.
   */
  function eldritchMeshes(an, pockets, rCore) {
    const per = Math.max(2, Math.ceil(24 / an.sectors)), n = per * an.sectors, R = an.rColor;
    const bands = an.bands.filter(b => b.z0 < an.colorTop - 1e-6).map(b => Object.assign({}, b, { z1: Math.min(b.z1, an.colorTop) }));
    const colorOf = bands.map(b => {
      const out = new Array(an.sectors).fill(0), act = [];
      for (const [s, c] of b.cols) { out[c] = s; act.push(s); }
      let k = 0;
      for (let c = 0; c < out.length; c++) if (!out[c] && act.length) out[c] = act[k++ % act.length];
      return out;
    });
    const colorAt = (z, i) => {
      let j = bands.findIndex(b => z < b.z1 - 1e-9); if (j < 0) j = bands.length - 1;
      const row = colorOf[j]; return row ? row[Math.floor(i / per)] || 0 : 0;
    };
    const top = an.colorTop;
    const ps = pockets.map(p => [Math.max(0, p[0]), Math.min(top, p[1])]).filter(p => p[1] > p[0]).sort((a, b) => a[0] - b[0]);
    const segs = []; let z = 0;
    for (const [a, b] of ps) { if (a > z) segs.push([z, a, false]); segs.push([Math.max(a, z), b, true]); z = b; }
    if (z < top) segs.push([z, top, false]);
    const T = { verts: [], tris: [], paint: [] }, P = { verts: [], tris: [], paint: [] };
    const ringAt = (M, r, zz) => ring(n, r, zz, M.verts, -Math.PI / 4);
    const quad = (M, a, b, c, d, s) => { M.tris.push(a, b, c, a, c, d); M.paint.push(s, s); };
    const EPS = 0.002; // shells don't touch (no shared vertices once a slicer welds the mesh); slice planes sit mid-layer
    for (const [s0, s1, tube] of segs) {
      const z0 = s0 > 0 ? s0 + EPS : s0, z1 = s1 < top ? s1 - EPS : s1;
      const cuts = [z0].concat(bands.map(b => b.z1).filter(c => c > z0 + 1e-6 && c < z1 - 1e-6), [z1]);
      const outer = cuts.map(c => ringAt(T, R, c));
      const inner = tube ? cuts.map(c => ringAt(T, rCore, c)) : null;
      for (let j = 0; j + 1 < cuts.length; j++) for (let i = 0; i < n; i++) {
        const i2 = (i + 1) % n, s = colorAt((cuts[j] + cuts[j + 1]) / 2, i);
        quad(T, outer[j][i], outer[j][i2], outer[j + 1][i2], outer[j + 1][i], s);
        if (tube) quad(T, inner[j][i2], inner[j][i], inner[j + 1][i], inner[j + 1][i2], 0); // unpainted: paint must not spread into the PETG core
      }
      const last = cuts.length - 1;
      if (tube) {
        for (let i = 0; i < n; i++) {
          const i2 = (i + 1) % n;
          quad(T, outer[0][i2], outer[0][i], inner[0][i], inner[0][i2], 0);
          quad(T, outer[last][i], outer[last][i2], inner[last][i2], inner[last][i], 0);
        }
        // PETG core for this pocket
        const pb = ringAt(P, rCore, z0), pt = ringAt(P, rCore, z1);
        const cb = P.verts.length / 3; P.verts.push(0, 0, z0);
        const ct = P.verts.length / 3; P.verts.push(0, 0, z1);
        for (let i = 0; i < n; i++) {
          const i2 = (i + 1) % n;
          quad(P, pb[i], pb[i2], pt[i2], pt[i], 0);
          P.tris.push(cb, pb[i2], pb[i], ct, pt[i], pt[i2]); P.paint.push(0, 0);
        }
      } else {
        const cb = T.verts.length / 3; T.verts.push(0, 0, z0);
        const ct = T.verts.length / 3; T.verts.push(0, 0, z1);
        for (let i = 0; i < n; i++) {
          const i2 = (i + 1) % n;
          T.tris.push(cb, outer[0][i2], outer[0][i]); T.paint.push(colorAt(z0 + 1e-4, i));
          T.tris.push(ct, outer[last][i], outer[last][i2]); T.paint.push(colorAt(z1 - 1e-4, i));
        }
      }
    }
    return { tower: T, pocket: P };
  }
  function petgTowerMesh(an) {
    return cylinder(an.rPetg, [0, an.petgTop], 24, null);
  }

  // ---------- placement ----------
  /**
   * Positions (bed coordinates of object centres) for model, PETG tower and color tower, on a line
   * running front-right from the model, so Bambu's object chain is color tower → PETG tower → model.
   */
  function place(mesh, an, settings) {
    const o = an.opts, bb = an.bbox;
    const cx = (bb.minX + bb.maxX) / 2, cy = (bb.minY + bb.maxY) / 2;
    const ux = Math.SQRT1_2, uy = -Math.SQRT1_2;
    let proj = 0;
    const v = mesh.verts;
    for (let i = 0; i < v.length; i += 3) proj = Math.max(proj, (v[i] - cx) * ux + (v[i + 1] - cy) * uy);
    const rC = an.rBase || an.rColor;
    const dP = proj + o.gap + an.rPetg, dC = an.single ? proj + o.gap + 10 + rC : dP + an.rPetg + o.gap + an.rColor;
    const items = {
      model: [0, 0],
      petg: [dP * ux, dP * uy],
      color: [dC * ux, dC * uy],
    };
    // fit the group on the bed
    let minX = bb.minX - cx, maxX = bb.maxX - cx, minY = bb.minY - cy, maxY = bb.maxY - cy;
    for (const [k, r] of (an.single ? [['color', rC + 10]] : [['petg', an.rPetg], ['color', an.rColor]])) {
      minX = Math.min(minX, items[k][0] - r); maxX = Math.max(maxX, items[k][0] + r);
      minY = Math.min(minY, items[k][1] - r); maxY = Math.max(maxY, items[k][1] + r);
    }
    const pa = (settings && settings.printable_area) || ['0x0', '256x0', '256x256', '0x256'];
    let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
    for (const p of pa) { const [x, y] = String(p).split('x').map(Number); bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); by0 = Math.min(by0, y); by1 = Math.max(by1, y); }
    const edge = 8;
    const w = maxX - minX, h = maxY - minY;
    const fits = w <= bx1 - bx0 - 2 * edge && h <= by1 - by0 - 2 * edge;
    const ox = (bx0 + bx1) / 2 - (minX + maxX) / 2, oy = (by0 + by1) / 2 - (minY + maxY) / 2;
    for (const k in items) { items[k][0] += ox; items[k][1] += oy; }
    return { items, fits, width: w, depth: h, bed: [bx1 - bx0, by1 - by0] };
  }

  // ---------- settings ----------
  function markDiff(st, index, keys) {
    const d = st.different_settings_to_system;
    if (!Array.isArray(d) || index >= d.length) return;
    const have = new Set((d[index] || '').split(';').filter(Boolean));
    for (const k of keys) have.add(k);
    d[index] = [...have].sort().join(';');
  }
  /** Print settings for PETG interface supports, towers instead of the prime tower. Returns a copy. */
  function applySettings(settings, o) {
    const st = JSON.parse(JSON.stringify(settings));
    const set = {
      enable_prime_tower: '0',
      enable_support: '1',
      support_type: 'tree(auto)',
      // support style left as the project has it (was tree_slim; slim branches broke on a tall 150% Stitch print)
      support_threshold_angle: String(o.thresholdAngle),
      support_filament: '0',
      support_interface_filament: String(o.petgSlot),
      support_interface_not_for_body: '1',
      support_interface_top_layers: String(o.interfaceLayers),
      support_interface_bottom_layers: '2',
      support_top_z_distance: '0',
      support_bottom_z_distance: String(o.layerHeight),
      support_interface_pattern: 'rectilinear_interlaced',
      support_interface_spacing: '0.5',
      support_object_xy_distance: '0.35',
      independent_support_layer_height: '0',
      reduce_crossing_wall: '1',
      layer_height: String(o.layerHeight),
    };
    if (o.modelInfill) set.sparse_infill_density = o.modelInfill; // the model's own infill (towers set theirs per object)
    const changed = [];
    for (const k in set) { if (st[k] !== set[k]) changed.push(k); st[k] = set[k]; }
    // PETG interface at 40 mm/s: Sarah's split Stitch supports came out much better than at Bambu's 80
    if (Array.isArray(st.support_interface_speed) && st.support_interface_speed[0] !== '40') { st.support_interface_speed = st.support_interface_speed.slice(); st.support_interface_speed[0] = '40'; changed.push('support_interface_speed'); }
    markDiff(st, 0, changed);
    // PETG values on the chosen slot
    const N = (st.filament_colour || []).length, i = o.petgSlot - 1;
    for (const k in PETG_PRESET) {
      const v = st[k], src = PETG_PRESET[k];
      if (!Array.isArray(v) || v.length % N) continue;
      const per = v.length / N;
      if (per !== src.length) continue;
      for (let j = 0; j < per; j++) v[i * per + j] = src[j];
    }
    markDiff(st, i + 1, PETG_DIFF.split(';'));
    return st;
  }

  // ---------- 3MF ----------
  function xmlEsc(s) { return String(s).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c])); }
  function fmt(x) { const s = (+x).toFixed(5); return s.replace(/\.?0+$/, '') || '0'; }
  function rnd() { return Math.floor(Math.random() * 0x10000).toString(16).padStart(4, '0'); }
  function objectModel(list, encodePaint) {
    const out = ['<?xml version="1.0" encoding="UTF-8"?>\n<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:BambuStudio="http://schemas.bambulab.com/package/2021" xmlns:p="http://schemas.microsoft.com/3dmanufacturing/production/2015/06" requiredextensions="p">\n <metadata name="BambuStudio:3mfVersion">1</metadata>\n <resources>\n'];
    for (const { id, mesh: m } of list) {
      out.push('  <object id="' + id + '" p:UUID="' + rnd() + rnd() + '-' + rnd() + '-' + rnd() + '-' + rnd() + '-' + rnd() + rnd() + rnd() + '" type="model">\n   <mesh>\n    <vertices>\n');
      const V = m.verts;
      for (let i = 0; i < V.length; i += 3) out.push('     <vertex x="' + fmt(V[i]) + '" y="' + fmt(V[i + 1]) + '" z="' + fmt(V[i + 2]) + '"/>\n');
      out.push('    </vertices>\n    <triangles>\n');
      for (let t = 0; t < m.tris.length / 3; t++) {
        const pc = m.paint[t] ? ' paint_color="' + encodePaint(m.paint[t]) + '"' : '';
        out.push('     <triangle v1="' + m.tris[t * 3] + '" v2="' + m.tris[t * 3 + 1] + '" v3="' + m.tris[t * 3 + 2] + '"' + pc + '/>\n');
      }
      out.push('    </triangles>\n   </mesh>\n  </object>\n');
    }
    out.push(' </resources>\n <build/>\n</model>\n');
    return out.join('');
  }
  // Solid towers: sparse infill at 100% with rectilinear lines ("zig-zag" in Bambu's settings). A project
// default like gyroid can't fill 100% cleanly (its wavy lines overlap and over-extrude), so the pattern is
// set too. The painted wedges' infill takes the wedge colors.
const TOWER_SETTINGS = { enable_support: '0', wall_loops: '2', sparse_infill_density: '100%', sparse_infill_pattern: 'zig-zag', brim_type: 'outer_only', brim_width: '10' }; // 10 mm: a 120 mm tower with a 5 mm brim was knocked off the bed

  /**
   * Add the towers to the files build3MF made (model = root object 2, mesh object 1), move the model,
   * and copy a variable layer height profile to every object.
   */
  function addTowers(files, towers, modelXY, encodePaint, keepProfile) {
    let root = files['3D/3dmodel.model'], rels = files['3D/_rels/3dmodel.model.rels'], ms = files['Metadata/model_settings.config'];
    // move the model
    root = root.replace(/(<item objectid="2"[^>]*transform="(?:\S+ ){9})(\S+) (\S+)/, (m, p) => p + fmt(modelXY[0]) + ' ' + fmt(modelXY[1]));
    let res = '', items = '', rl = '', obj = '', inst = '', asm = '', cut = '';
    let nextId = 100;
    towers.forEach((t, k) => {
      const rootId = 4 + 2 * k, path = '3D/Objects/object_' + (k + 2) + '.model';
      const parts = (t.parts || [{ name: t.name, mesh: t.mesh, extruder: t.extruder }]).map(p => Object.assign({ id: nextId++ }, p));
      files[path] = objectModel(parts, encodePaint);
      res += '  <object id="' + rootId + '" p:UUID="0000000' + (k + 3) + '-61cb-4c03-9d28-' + rnd() + rnd() + rnd() + '" type="model">\n   <components>\n';
      for (const p of parts) res += '    <component p:path="/' + path + '" objectid="' + p.id + '" p:UUID="' + rnd() + rnd() + '-b206-40ff-9872-' + rnd() + rnd() + rnd() + '" transform="1 0 0 0 1 0 0 0 1 0 0 0"/>\n';
      res += '   </components>\n  </object>\n';
      items += '  <item objectid="' + rootId + '" p:UUID="0000000' + (k + 3) + '-b1ec-4553-aec9-' + rnd() + rnd() + rnd() + '" transform="1 0 0 0 1 0 0 0 1 ' + fmt(t.xy[0]) + ' ' + fmt(t.xy[1]) + ' 0" printable="1"/>\n';
      rl += ' <Relationship Target="/' + path + '" Id="rel-' + (k + 2) + '" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/>\n';
      const nT = parts.reduce((a, p) => a + p.mesh.tris.length / 3, 0);
      obj += '  <object id="' + rootId + '">\n    <metadata key="name" value="' + xmlEsc(t.name) + '"/>\n    <metadata key="extruder" value="' + t.extruder + '"/>\n';
      const ts = Object.assign({}, TOWER_SETTINGS, t.settings || {});
      for (const key in ts) obj += '    <metadata key="' + key + '" value="' + ts[key] + '"/>\n';
      obj += '    <metadata face_count="' + nT + '"/>\n';
      for (const p of parts) {
        const pn = p.mesh.tris.length / 3;
        obj += '    <part id="' + p.id + '" subtype="' + (p.subtype || 'normal_part') + '">\n      <metadata key="name" value="' + xmlEsc(p.name) + '"/>\n      <metadata key="matrix" value="1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 1"/>\n' +
          (p.extruder !== t.extruder ? '      <metadata key="extruder" value="' + p.extruder + '"/>\n' : '') +
          '      <mesh_stat face_count="' + pn + '" edges_fixed="0" degenerate_facets="0" facets_removed="0" facets_reversed="0" backwards_edges="0"/>\n    </part>\n';
        cut += ' <object id="' + p.id + '">\n  <cut_id id="0" check_sum="1" connectors_cnt="0"/>\n </object>\n';
      }
      obj += '  </object>\n';
      inst += '    <model_instance>\n      <metadata key="object_id" value="' + rootId + '"/>\n      <metadata key="instance_id" value="0"/>\n      <metadata key="identify_id" value="' + (80 + k) + '"/>\n    </model_instance>\n';
      asm += '   <assemble_item object_id="' + rootId + '" instance_id="0" transform="1 0 0 0 1 0 0 0 1 ' + fmt(t.xy[0]) + ' ' + fmt(t.xy[1]) + ' 0" offset="0 0 0" />\n';
    });
    // towers first in the object list (Orca "As object list" users get the right order too)
    root = root.replace(' <resources>\n', ' <resources>\n' + res).replace(/(<build[^>]*>\n)/, '$1' + items);
    rels = rels.replace('<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n', '$&' + rl);
    ms = ms.replace('<config>\n', '<config>\n' + obj).replace(/(\s*<model_instance>)/, '\n' + inst.replace(/\n$/, '') + '$1').replace('  <assemble>\n', '  <assemble>\n' + asm);
    files['3D/3dmodel.model'] = root;
    files['3D/_rels/3dmodel.model.rels'] = rels;
    files['Metadata/model_settings.config'] = ms;
    files['Metadata/cut_information.xml'] = files['Metadata/cut_information.xml'].replace('</objects>', cut + '</objects>');
    // variable layer height: same profile for every object
    const lp = files['Metadata/layer_heights_profile.txt'];
    if (typeof lp === 'string') {
      const m = /object_id=\d+\|([^\n]*)/.exec(lp);
      if (keepProfile && m) {
        const lines = [];
        for (let k = 1; k <= towers.length + 1; k++) lines.push('object_id=' + k + '|' + m[1]);
        files['Metadata/layer_heights_profile.txt'] = lines.join('\n') + '\n';
      } else delete files['Metadata/layer_heights_profile.txt'];
    }
    return files;
  }

  /**
   * Whole export: settings for PETG interface, the model, and both towers.
   * @returns {{files, analysis, placement}}
   */
  /**
   * The physical filament covering the most surface (not PETG): used for the model's insides (object
   * filament) and the color tower's base, so the most-used color is the one that needs no wedge.
   */
  function dominantSlot(mesh, settings, petgSlot) {
    const mixed = settings.filament_is_mixed || [];
    const { verts: v, tris: tr, paint } = mesh, area = new Map();
    for (let t = 0; t < tr.length / 3; t++) {
      const s = paint[t] || 1;
      if (s === petgSlot || mixed[s - 1] === '1') continue;
      const a = tr[t * 3] * 3, b = tr[t * 3 + 1] * 3, c = tr[t * 3 + 2] * 3;
      const ux = v[b] - v[a], uy = v[b + 1] - v[a + 1], uz = v[b + 2] - v[a + 2];
      const wx = v[c] - v[a], wy = v[c + 1] - v[a + 1], wz = v[c + 2] - v[a + 2];
      const ar = Math.hypot(uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx);
      area.set(s, (area.get(s) || 0) + ar);
    }
    let best = 1, bestA = -1;
    for (const [s, ar] of area) if (ar > bestA) { best = s; bestA = ar; }
    return best;
  }

  function build(core, template, mesh, name, opts) {
    const o = Object.assign({}, DEFAULTS, opts || {});
    if (o.pockets && o.pockets.length) o.petgHeight = Math.max(...o.pockets.map(p => p[1]));
    const settings = JSON.parse(template['Metadata/project_settings.config']);
    if (!o.baseSlot) o.baseSlot = dominantSlot(mesh, settings, o.petgSlot);
    if (!o.mixed) o.mixed = settings.filament_is_mixed || [];
    // how far painted top/bottom surfaces reach into the model (solid shells)
    if (!opts || opts.topShell == null) o.topShell = Math.max(+settings.top_shell_thickness || 0, (+settings.top_shell_layers || 0) * o.layerHeight) || DEFAULTS.topShell;
    if (!opts || opts.bottomShell == null) o.bottomShell = Math.max(+settings.bottom_shell_thickness || 0, (+settings.bottom_shell_layers || 0) * o.layerHeight) || DEFAULTS.bottomShell;
    const an = analyze(mesh, o);
    // Filaments a slice prints at each height outside the towers (supports in the body color, say):
    // o.layerTools = [[z, [slots]], …]. Added to the bands so the tower primes them too.
    if (o.layerTools) for (const b of an.bands) {
      const add = new Set(b.set);
      for (const [z, sl] of o.layerTools) if (z > b.z0 + 1e-6 && z <= b.z1 + 1e-6) for (const x of sl) if (x !== o.petgSlot) add.add(x);
      if (add.size !== b.set.length) b.set = [...add].sort((x, y) => x - y);
    }
    // Eldritch tower: hollow above the core, so widen it to keep the same ring area for priming
    const eld = o.eldritch || (o.pockets && o.pockets.length);
    const rCore = Math.max(4, Math.sqrt((o.primePetg / o.layerHeight) / Math.PI));
    if (eld) {
      an.single = true;
      if (o.layout === 'stripes') { an.stripe = stripePlan(an, o, o.pockets && o.pockets.length ? Math.max(...o.pockets.map(p => p[1])) : an.petgTop, o.baseSlot); an.rColor = an.stripe.rHalf; }
      else {
      // widest part of the tower (towerProfile): one priming wedge per color in the busiest band
      const maxK = Math.max(1, ...an.bands.map(b => b.set.length));
      an.rColor = Math.max(rCore + 4, Math.sqrt(maxK * (o.primeColor / o.layerHeight) / Math.PI + rCore * rCore));
      // tall, thin towers get knocked over: flare the base when the tower is over 4× as tall as it is wide
      if (o.flare !== false && an.colorTop > 8 * an.rColor) { an.rBase = o.flareRadius || an.rColor + 8; an.hFlare = o.flareHeight || 30; }
      }
    }
    const pl = place(mesh, an, settings);
    if (!pl.fits) {
      const e = new Error('The model and towers need ' + Math.round(pl.width) + ' × ' + Math.round(pl.depth) + ' mm, but the plate is ' + pl.bed[0] + ' × ' + pl.bed[1] + ' mm.');
      e.code = 'nofit'; throw e;
    }
    const st = applySettings(settings, o);
    const tpl = Object.assign({}, template, { 'Metadata/project_settings.config': JSON.stringify(st, null, 4) });
    const files = core.build3MF(tpl, mesh, name);
    let towers;
    // Eldritch tower: one tower with a solid PETG core from the plate up to the PETG height. (Separate
    // PETG pockets on only the PETG layers lifted off the PLA below them and came loose in the test print,
    // 2026-12-06; the solid core printed fine.)
    if (o.eldritch && !(o.pockets && o.pockets.length)) o.pockets = [[0, an.petgTop]];
    if (o.pockets && o.pockets.length) {
      // Eldritch tower: one tower, PETG pocket in its core on the PETG layers; it takes the PETG tower's place
      // Pockets sit exactly on layer boundaries (modifier test: exact, 1/4 and 1/2 layer early all gave the
      // same layers higher up).
      const shift = o.pocketShift != null ? o.pocketShift : 0;
      const lastPocket = Math.max(...o.pockets.map(p => p[1]));
      an.colorTop = Math.max(an.colorTop, lastPocket + o.topShell + o.layerHeight);
      const em = eldritchMeshes(an, o.pockets.map(p => [Math.max(0, p[0] - shift), p[1]]), rCore);
      // paint reaches in from the outside at most to the core, so the PETG part keeps its own filament.
      // One bottom shell layer: in Bambu's bottom shell layers (3 by default) the whole tower printed as
      // solid infill in the base filament, so a pocket starting there lost its first PETG layer (2026-12-06 slice).
      // The tower is solid anyway, so it needs no extra bottom shells.
      const prof = towerProfile(an, o, lastPocket, rCore);
      const depth = Math.max(1, Math.floor((prof.rAtTop - rCore - 0.4) * 10) / 10);
      // Where the tower is wider than at the core's top (flared base, busier bands lower down), paint doesn't
      // reach the middle and the slicer prints the tower's own filament there on every layer. Make that a
      // filament the model is already printing at those heights, so it costs no extra tool change.
      const run = new Map();
      for (const b of an.bands) { const h = Math.min(b.z1, lastPocket) - b.z0; if (h > 0) for (const sl of b.set) run.set(sl, (run.get(sl) || 0) + h); }
      // Prefer a filament that isn't silk: on the split Stitch (2026-12-10) the silk gold filling the stripe
      // tower's PETG borders came out stringy and rough at the sides.
      const ids = settings.filament_settings_id || [], silk = sl => /silk/i.test(ids[sl - 1] || '');
      let fillSlot = o.baseSlot, best = -1;
      for (const [sl, h] of run) { const sc = h - (silk(sl) ? 1e6 : 0); if (sc > best) { best = sc; fillSlot = sl; } }
      if (an.stripe) {
        const sp = stripePlan(an, o, lastPocket, fillSlot); an.stripe = sp;
        towers = [{ name: 'Eldritch tower', xy: pl.items.color, extruder: fillSlot, settings: { bottom_shell_layers: '1', bottom_shell_thickness: '0' }, parts: stripeParts(sp, o, fillSlot) }];
      } else
      towers = [{ name: 'Eldritch tower', xy: pl.items.color, extruder: fillSlot, settings: { mmu_segmented_region_max_width: String(depth), bottom_shell_layers: '1', bottom_shell_thickness: '0' }, parts: [
        // one plain painted tower; the pockets are a modifier that switches its core to PETG. (Stacked
        // shells with 0.002 mm gaps failed: a gap on a slice plane emptied that layer and Bambu put
        // supports under the tower.)
        // Bottom left unpainted: Bambu carries a painted bottom face up through the bottom shell layers
        // (3), across the whole tower, which overrode the PETG modifier there (pocket at layer 3 lost in
        // every test). For the same reason the tower runs a top shell past the last pocket.
        { name: 'Eldritch tower', mesh: hollowTowerMesh(prof, lastPocket, rCore), extruder: fillSlot },
        { name: 'PETG pocket', mesh: coreMesh(prof, rCore, 1e9, lastPocket), extruder: o.petgSlot, subtype: 'modifier_part' },
      ] }];
    } else towers = [
      { name: 'Color tower', mesh: colorTowerMesh(an), xy: pl.items.color, extruder: o.baseSlot },
      { name: 'PETG tower', mesh: petgTowerMesh(an), xy: pl.items.petg, extruder: o.petgSlot },
    ];
    addTowers(files, towers, pl.items.model, core.encodePaint, o.keepProfile !== false);
    // the model's insides in the base filament too (every triangle carries its own paint)
    files['Metadata/model_settings.config'] = files['Metadata/model_settings.config'].replace(/(<object id="2">\s*<metadata key="name" value="[^"]*"\/>\s*<metadata key="extruder" value=")\d+"/, '$1' + o.baseSlot + '"');
    return { files, analysis: an, placement: pl, towers };
  }

  /**
   * Where a sliced plate really prints PETG on the model (support interface), read from Bambu's G-code.
   * Tools: T<n> = filament n+1. PETG filament from slice_info (type PETG), or petgSlot. Moves inside a
   * tower object (labelled "Color tower", "PETG tower", "Eldritch tower") are ignored; without object
   * labels (one object) every PETG move counts.
   * @returns {{top, layer, layers, slot}} top = Z of the last layer with PETG on the model (mm), or null.
   */
  function petgFromSlice(gcode, sliceInfo, petgSlot) {
    let slot = petgSlot || 0;
    const names = {};
    if (sliceInfo) {
      const re = /<filament id="(\d+)"[^>]*?\stype="([^"]*)"/g; let m; // " type=", not "volume_type="
      while ((m = re.exec(sliceInfo))) if (/PETG/i.test(m[2]) && !petgSlot) { slot = +m[1]; break; }
      const ro = /identify_id="(\d+)" name="([^"]*)"/g;
      while ((m = ro.exec(sliceInfo))) names[m[1]] = m[2];
    }
    if (!slot) return { top: null, layer: 0, layers: 0, slot: 0, reason: 'no PETG filament in this slice' };
    const tool = slot - 1;
    let layer = 0, z = 0, cur = -1, inTower = false, top = null, topLayer = 0, count = 0, lastCounted = -1;
    let i = 0;
    const n = gcode.length;
    while (i < n) {
      let j = gcode.indexOf('\n', i); if (j < 0) j = n;
      const c = gcode.charCodeAt(i);
      if (c === 59) { // ';'
        if (gcode.startsWith('; CHANGE_LAYER', i)) layer++;
        else if (gcode.startsWith('; Z_HEIGHT:', i)) z = parseFloat(gcode.slice(i + 11, j));
        else if (gcode.startsWith('; start printing object, unique label id:', i)) {
          const id = gcode.slice(i + 41, j).trim(), nm = names[id] || '';
          inTower = /^(Color tower|PETG tower|Eldritch tower)$/.test(nm);
        } else if (gcode.startsWith('; stop printing object', i)) inTower = false;
      } else if (c === 84) { // 'T'
        const d = gcode.slice(i + 1, j).trim();
        if (/^\d+$/.test(d)) cur = +d;
      } else if (c === 71 && cur === tool && !inTower && layer > 0 && gcode.startsWith('G1 ', i)) {
        const line = gcode.slice(i, j);
        const e = line.indexOf(' E');
        if (e > 0 && line.charCodeAt(e + 2) !== 45 && line.indexOf(' X') > 0) { // extruding move, not a retract
          if (layer !== lastCounted) { count++; lastCounted = layer; }
          top = z; topLayer = layer;
        }
      }
      i = j + 1;
    }
    return { top, layer: topLayer, layers: count, slot };
  }

  const api = { DEFAULTS, PETG_PRESET, petgFromSlice, dominantSlot, analyze, eldritchMeshes, place, applySettings, colorTowerMesh, petgTowerMesh, addTowers, build, stripePlan };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.LabTowers = api;
})(typeof window !== 'undefined' ? window : null);
