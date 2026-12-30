/* Oz's own blocky character (original design), drawn as SVG with accessories on top. */
OZ.avatar = (function () {
  const SKIN = '#FFCF4A', SKIN_D = '#E8A92A';

  function capeSvg(id) {
    if (!id) return '';
    const fills = {
      cape_red: '<path d="M34 62 L86 62 L98 150 L22 150 Z" fill="#E63946"/><path d="M34 62 L86 62 L92 100 L28 100Z" fill="#C1121F" opacity=".35"/>',
      cape_purple: '<path d="M34 62 L86 62 L100 152 L20 152 Z" fill="#6A2FB5"/><text x="60" y="135" font-size="18" text-anchor="middle" fill="#FFD23F">★</text><text x="40" y="118" font-size="12" text-anchor="middle" fill="#FFD23F">★</text><text x="80" y="122" font-size="12" text-anchor="middle" fill="#FFD23F">★</text>',
      cape_rainbow: '<defs><linearGradient id="rb" x1="0" x2="1"><stop offset="0" stop-color="#FF5A5F"/><stop offset=".2" stop-color="#FF9F1C"/><stop offset=".4" stop-color="#FFD23F"/><stop offset=".6" stop-color="#06D6A0"/><stop offset=".8" stop-color="#3A86FF"/><stop offset="1" stop-color="#9B5DE5"/></linearGradient></defs><path d="M34 62 L86 62 L100 152 L20 152 Z" fill="url(#rb)"/>',
    };
    return fills[id] || '';
  }

  function hatSvg(id) {
    const hats = {
      cap: '<rect x="36" y="6" width="48" height="16" rx="7" fill="#E63946"/><rect x="58" y="17" width="36" height="6" rx="3" fill="#C1121F"/><circle cx="60" cy="7" r="3" fill="#C1121F"/>',
      crown: '<path d="M38 22 L38 2 L49 12 L60 -2 L71 12 L82 2 L82 22 Z" fill="#FFD23F" stroke="#D99A00" stroke-width="2.5" stroke-linejoin="round"/><circle cx="60" cy="14" r="3.5" fill="#E63946"/><circle cx="46" cy="16" r="2.5" fill="#3A86FF"/><circle cx="74" cy="16" r="2.5" fill="#06D6A0"/>',
      wizard: '<path d="M60 -22 L30 20 L90 20 Z" fill="#6A2FB5"/><rect x="28" y="16" width="64" height="7" rx="3" fill="#4B1D8A"/><text x="60" y="8" font-size="14" text-anchor="middle" fill="#FFD23F">★</text><text x="50" y="-4" font-size="8" text-anchor="middle" fill="#FFD23F">★</text>',
      tophat: '<rect x="42" y="-12" width="36" height="30" rx="3" fill="#222A44"/><rect x="42" y="8" width="36" height="6" fill="#E63946"/><rect x="30" y="16" width="60" height="6" rx="3" fill="#222A44"/>',
      headphones: '<path d="M36 36 Q36 4 60 4 Q84 4 84 36" fill="none" stroke="#FF4FA3" stroke-width="6" stroke-linecap="round"/><rect x="29" y="28" width="12" height="20" rx="5" fill="#FF4FA3"/><rect x="79" y="28" width="12" height="20" rx="5" fill="#FF4FA3"/>',
    };
    return hats[id] || '';
  }

  function glassesSvg(id) {
    const g = {
      shades: '<rect x="43" y="28" width="15" height="11" rx="4" fill="#1B1F33"/><rect x="62" y="28" width="15" height="11" rx="4" fill="#1B1F33"/><rect x="57" y="31" width="6" height="3" fill="#1B1F33"/><rect x="46" y="30" width="5" height="3" fill="#fff" opacity=".6"/><rect x="65" y="30" width="5" height="3" fill="#fff" opacity=".6"/>',
      star_glasses: '<text x="50.5" y="42" font-size="20" text-anchor="middle" fill="#FF4FA3" stroke="#D1207A" stroke-width="1">★</text><text x="69.5" y="42" font-size="20" text-anchor="middle" fill="#FF4FA3" stroke="#D1207A" stroke-width="1">★</text>',
    };
    return g[id] || '';
  }

  function petSvg(id) {
    const item = OZ.data.ITEMS.find((i) => i.id === id);
    if (!item) return '';
    return '<text x="100" y="66" font-size="30" text-anchor="middle">' + item.emoji + '</text>';
  }

  // eq: {hat, glasses, cape, pet}
  function svg(eq, cls, viewBox) {
    eq = eq || {};
    const face = eq.glasses
      ? ''
      : '<rect x="47" y="30" width="7" height="9" rx="2" fill="#26315A"/><rect x="66" y="30" width="7" height="9" rx="2" fill="#26315A"/><rect x="48" y="31" width="3" height="3" fill="#fff"/><rect x="67" y="31" width="3" height="3" fill="#fff"/>';
    return (
      '<svg class="' + (cls || '') + '" viewBox="' + (viewBox || '0 -26 124 188') + '" xmlns="http://www.w3.org/2000/svg">' +
      '<ellipse cx="60" cy="156" rx="34" ry="6" fill="rgba(0,0,0,.15)"/>' +
      capeSvg(eq.cape) +
      // legs
      '<rect x="39" y="104" width="19" height="46" rx="3" fill="#2B4C9B"/><rect x="62" y="104" width="19" height="46" rx="3" fill="#2B4C9B"/>' +
      '<rect x="37" y="144" width="22" height="9" rx="3" fill="#222A44"/><rect x="61" y="144" width="22" height="9" rx="3" fill="#222A44"/>' +
      // arms
      '<rect x="18" y="62" width="16" height="44" rx="4" fill="' + SKIN + '"/><rect x="86" y="62" width="16" height="44" rx="4" fill="' + SKIN + '"/>' +
      '<rect x="18" y="62" width="16" height="18" rx="4" fill="#2DC653"/><rect x="86" y="62" width="16" height="18" rx="4" fill="#2DC653"/>' +
      // torso
      '<rect x="34" y="60" width="52" height="48" rx="5" fill="#2DC653"/><rect x="34" y="96" width="52" height="10" fill="#1A9139"/>' +
      '<text x="60" y="90" font-size="24" font-weight="700" text-anchor="middle" fill="#fff" font-family="Fredoka, Arial">A</text>' +
      // head
      '<rect x="36" y="14" width="48" height="46" rx="7" fill="' + SKIN + '"/><rect x="36" y="50" width="48" height="10" rx="4" fill="' + SKIN_D + '" opacity=".5"/>' +
      '<rect x="36" y="12" width="48" height="11" rx="5" fill="#7A4B2A"/>' +
      face +
      '<path d="M49 46 Q60 55 71 46" fill="none" stroke="#26315A" stroke-width="3.5" stroke-linecap="round"/>' +
      '<circle cx="44" cy="44" r="3.5" fill="#FF8FA3" opacity=".7"/><circle cx="76" cy="44" r="3.5" fill="#FF8FA3" opacity=".7"/>' +
      glassesSvg(eq.glasses) +
      hatSvg(eq.hat) +
      petSvg(eq.pet) +
      '</svg>'
    );
  }

  // A small preview of one item for the wardrobe grid.
  function itemPreview(item) {
    const eq = {};
    eq[item.type] = item.id;
    // Zoom in on the part of the body the item is worn on.
    const zoom = { hat: '22 -26 80 90', glasses: '26 6 72 60', pet: '40 6 84 90', cape: '0 30 124 130' };
    return svg(eq, '', zoom[item.type]);
  }

  return { svg, itemPreview };
})();
