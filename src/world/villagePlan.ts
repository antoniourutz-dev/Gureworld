// The same footprints drive the architecture, collisions and camera occlusion.
export const houses = [
  // centre X/Z, frontage, depth, eaves, angle, trim
  [-7.8, -19.6, 7.2, 6, 6.6, 0, '#982e24'],
  [7.6, -19.3, 7.4, 6, 5.8, 0, '#145348'],
  [-15.6, -22, 7.3, 6, 5.3, 0, '#355676'],
  [15.7, -23.4, 7.2, 6, 6.6, 0, '#a73724'],
  [-10, -28, 8, 6, 8.8, 0, '#743b26'],
  [8.4, -28.6, 7, 6, 7.8, 0, '#863622'],
  [-20.8, -13.6, 6.7, 5.6, 6, Math.PI / 2, '#326354'],
  [-20.2, 11.8, 7.2, 6, 6.5, Math.PI / 2, '#8e2921'],
  [-10, 21, 7, 6, 6.4, Math.PI, '#9b4123'],
  [9.5, 21.8, 7, 6, 5.8, Math.PI, '#245845'],
  [21.6, 10.4, 7, 6, 6.2, -Math.PI / 2, '#973820'],
  [56, 16.3, 7.6, 6, 5.8, Math.PI, '#9b3322'],
] as const;
export const footprints = houses.map(([x, z, width, depth, h, angle], i) => {
  const side = Math.abs(Math.sin(angle)) > 0.5;
  const dx = (side ? depth : width) * 0.5,
    dz = (side ? width : depth) * 0.5;
  return {
    id: 'caserio_' + i,
    minX: x - dx,
    maxX: x + dx,
    minZ: z - dz,
    maxZ: z + dz,
    minY: -1,
    maxY: h + 3,
    blocksCamera: true,
  };
});
