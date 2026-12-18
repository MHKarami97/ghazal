import type { GanjoorPerson, GanjoorPersonRelation } from '../types/ganjoor';
import { formatPairRelationLabel, normalizePersonGender, type NormalizedGender } from './kinshipFormatter';

export type FamilyNodeKind =
  | 'focus'
  | 'parent'
  | 'grandparent'
  | 'ancestor'
  | 'child'
  | 'grandchild'
  | 'descendant'
  | 'sibling'
  | 'spouse';

export type FamilyEdgeType = 'Parent' | 'Spouse' | 'Sibling' | 'Ancestor';

export var FAMILY_NODE_WIDTH = 196;
export var FAMILY_NODE_HEIGHT = 88;

var NODE_GAP = 26;
var ROW_GAP = 118;
var PADDING_X = 44;
var PADDING_TOP = 68;
var PADDING_BOTTOM = 44;

export interface KinshipIndex {
  personById: Map<number, GanjoorPerson>;
  relations: GanjoorPersonRelation[];
  parentIdsOf: Map<number, number[]>;
  childIdsOf: Map<number, number[]>;
  spouseIdsOf: Map<number, number[]>;
  siblingIdsOf: Map<number, number[]>;
  ancestorIdsOf: Map<number, number[]>;
  descendantIdsOf: Map<number, number[]>;
  neighborIdsOf: Map<number, number[]>;
}

export interface FamilyGraphNode {
  personId: number;
  generation: number;
  kind: FamilyNodeKind;
  gender: NormalizedGender;
  role: string;
  isFocus: boolean;
}

export interface FamilyGraphEdge {
  key: string;
  type: FamilyEdgeType;
  fromId: number;
  toId: number;
  label: string;
  description: string;
}

export interface FamilyGraphModel {
  focusId: number;
  nodes: FamilyGraphNode[];
  edges: FamilyGraphEdge[];
}

export interface PositionedFamilyNode extends FamilyGraphNode {
  x: number;
  y: number;
  person: GanjoorPerson;
}

export interface PositionedFamilyEdge extends FamilyGraphEdge {
  path: string;
  labelX: number;
  labelY: number;
}

export interface FamilyGraphLayout {
  width: number;
  height: number;
  nodes: PositionedFamilyNode[];
  edges: PositionedFamilyEdge[];
}

function appendUnique(map: Map<number, number[]>, key: number, value: number): void {
  var list = map.get(key);
  if (!list) {
    map.set(key, [value]);
    return;
  }
  if (list.indexOf(value) === -1) list.push(value);
}

export function buildKinshipIndex(
  people: GanjoorPerson[],
  relations: GanjoorPersonRelation[]
): KinshipIndex {
  var personById = new Map<number, GanjoorPerson>();
  people.forEach(function (p) {
    personById.set(p.Id, p);
  });

  var parentIdsOf = new Map<number, number[]>();
  var childIdsOf = new Map<number, number[]>();
  var spouseIdsOf = new Map<number, number[]>();
  var siblingIdsOf = new Map<number, number[]>();
  var ancestorIdsOf = new Map<number, number[]>();
  var descendantIdsOf = new Map<number, number[]>();
  var neighborIdsOf = new Map<number, number[]>();

  relations.forEach(function (rel) {
    if (!personById.has(rel.Person1Id) || !personById.has(rel.Person2Id)) return;

    appendUnique(neighborIdsOf, rel.Person1Id, rel.Person2Id);
    appendUnique(neighborIdsOf, rel.Person2Id, rel.Person1Id);

    if (rel.RelationType === 'Parent') {
      appendUnique(parentIdsOf, rel.Person2Id, rel.Person1Id);
      appendUnique(childIdsOf, rel.Person1Id, rel.Person2Id);
    } else if (rel.RelationType === 'Spouse') {
      appendUnique(spouseIdsOf, rel.Person1Id, rel.Person2Id);
      appendUnique(spouseIdsOf, rel.Person2Id, rel.Person1Id);
    } else if (rel.RelationType === 'Sibling') {
      appendUnique(siblingIdsOf, rel.Person1Id, rel.Person2Id);
      appendUnique(siblingIdsOf, rel.Person2Id, rel.Person1Id);
    } else if (rel.RelationType === 'Ancestor') {
      appendUnique(ancestorIdsOf, rel.Person2Id, rel.Person1Id);
      appendUnique(descendantIdsOf, rel.Person1Id, rel.Person2Id);
    }
  });

  return {
    personById,
    relations,
    parentIdsOf,
    childIdsOf,
    spouseIdsOf,
    siblingIdsOf,
    ancestorIdsOf,
    descendantIdsOf,
    neighborIdsOf
  };
}

export function getKinshipRole(kind: FamilyNodeKind, gender: NormalizedGender): string {
  switch (kind) {
    case 'focus':
      return 'شخص کانونی';
    case 'parent':
      if (gender === 'male') return 'پدر';
      if (gender === 'female') return 'مادر';
      return 'والد';
    case 'grandparent':
      if (gender === 'male') return 'پدربزرگ';
      if (gender === 'female') return 'مادربزرگ';
      return 'نیا / جد';
    case 'ancestor':
      if (gender === 'female') return 'نیا / جدّه';
      return 'نیا / جد';
    case 'child':
      if (gender === 'male') return 'پسر';
      if (gender === 'female') return 'دختر';
      return 'فرزند';
    case 'grandchild':
      return 'نواده';
    case 'descendant':
      return 'نواده / نسل';
    case 'sibling':
      if (gender === 'male') return 'برادر';
      if (gender === 'female') return 'خواهر';
      return 'خواهر / برادر';
    case 'spouse':
      return 'همسر';
  }
}

function cleanVerbLabel(label: string): string {
  return label.replace(/\u0650/g, '').trim();
}

export function buildFamilyGraph(
  index: KinshipIndex,
  focusId: number,
  includeExtendedAncestors = false
): FamilyGraphModel | null {
  var focus = index.personById.get(focusId);
  if (!focus) return null;

  var nodeInfo = new Map<number, { generation: number; kind: FamilyNodeKind }>();
  nodeInfo.set(focusId, { generation: 0, kind: 'focus' });

  function addNode(id: number, generation: number, kind: FamilyNodeKind): void {
    if (id === focusId || !index.personById.has(id)) return;
    var existing = nodeInfo.get(id);
    if (!existing) {
      nodeInfo.set(id, { generation, kind });
      return;
    }
    if (Math.abs(generation) < Math.abs(existing.generation)) {
      nodeInfo.set(id, { generation, kind });
    }
  }

  var parentIds = index.parentIdsOf.get(focusId) || [];
  parentIds.forEach(function (pid) {
    addNode(pid, -1, 'parent');
  });

  parentIds.forEach(function (pid) {
    (index.parentIdsOf.get(pid) || []).forEach(function (gpid) {
      addNode(gpid, -2, 'grandparent');
    });
  });

  if (includeExtendedAncestors) {
    (index.ancestorIdsOf.get(focusId) || []).forEach(function (aid) {
      addNode(aid, -2, 'ancestor');
    });
  }

  var childIds = index.childIdsOf.get(focusId) || [];
  childIds.forEach(function (cid) {
    addNode(cid, 1, 'child');
  });

  childIds.forEach(function (cid) {
    (index.childIdsOf.get(cid) || []).forEach(function (gcid) {
      addNode(gcid, 2, 'grandchild');
    });
  });

  if (includeExtendedAncestors) {
    (index.descendantIdsOf.get(focusId) || []).forEach(function (did) {
      addNode(did, 2, 'descendant');
    });
  }

  var siblingIds = new Set<number>(index.siblingIdsOf.get(focusId) || []);
  parentIds.forEach(function (pid) {
    (index.childIdsOf.get(pid) || []).forEach(function (cid) {
      if (cid !== focusId) siblingIds.add(cid);
    });
  });
  siblingIds.forEach(function (sid) {
    addNode(sid, 0, 'sibling');
  });

  (index.spouseIdsOf.get(focusId) || []).forEach(function (spid) {
    if (spid === focusId || !index.personById.has(spid)) return;
    var existing = nodeInfo.get(spid);
    if (!existing || existing.generation === 0) {
      nodeInfo.set(spid, { generation: 0, kind: 'spouse' });
    } else {
      addNode(spid, 0, 'spouse');
    }
  });

  var nodes: FamilyGraphNode[] = [];
  nodeInfo.forEach(function (info, id) {
    var person = index.personById.get(id);
    if (!person) return;
    var gender = normalizePersonGender(person.Gender);
    nodes.push({
      personId: id,
      generation: info.generation,
      kind: info.kind,
      gender,
      role: getKinshipRole(info.kind, gender),
      isFocus: id === focusId
    });
  });

  var edges: FamilyGraphEdge[] = [];
  var seenEdges = new Set<string>();
  var parentPairKeys = new Set<string>();

  function addEdge(
    key: string,
    type: FamilyEdgeType,
    fromId: number,
    toId: number,
    label: string,
    description: string
  ): void {
    if (seenEdges.has(key)) return;
    seenEdges.add(key);
    edges.push({ key, type, fromId, toId, label, description });
  }

  function personName(id: number): string {
    return index.personById.get(id)?.Name || `شخص کد ${id}`;
  }

  function addParentEdge(parentId: number, childId: number): void {
    var parent = index.personById.get(parentId);
    if (!parent) return;
    var key = `Parent:${parentId}:${childId}`;
    if (seenEdges.has(key)) return;
    parentPairKeys.add(`${parentId}:${childId}`);
    var label = formatPairRelationLabel('Parent', parent);
    addEdge(
      key,
      'Parent',
      parentId,
      childId,
      label,
      `${personName(parentId)} ${cleanVerbLabel(label)} ${personName(childId)} است.`
    );
  }

  index.relations.forEach(function (rel) {
    if (!nodeInfo.has(rel.Person1Id) || !nodeInfo.has(rel.Person2Id)) return;

    if (rel.RelationType === 'Parent') {
      addParentEdge(rel.Person1Id, rel.Person2Id);
      return;
    }

    if (rel.RelationType === 'Ancestor') {
      if (!includeExtendedAncestors) return;
      if (
        parentPairKeys.has(`${rel.Person1Id}:${rel.Person2Id}`) ||
        (index.parentIdsOf.get(rel.Person2Id) || []).indexOf(rel.Person1Id) !== -1
      ) {
        return;
      }
      var ancestorLabel = formatPairRelationLabel('Ancestor', index.personById.get(rel.Person1Id));
      addEdge(
        `Ancestor:${rel.Person1Id}:${rel.Person2Id}`,
        'Ancestor',
        rel.Person1Id,
        rel.Person2Id,
        ancestorLabel,
        `${personName(rel.Person1Id)} نیا یا جدِ ${personName(rel.Person2Id)} است.`
      );
      return;
    }

    if (rel.RelationType === 'Spouse') {
      var minSpouse = Math.min(rel.Person1Id, rel.Person2Id);
      var maxSpouse = Math.max(rel.Person1Id, rel.Person2Id);
      addEdge(
        `Spouse:${minSpouse}:${maxSpouse}`,
        'Spouse',
        rel.Person1Id,
        rel.Person2Id,
        'همسرِ',
        `${personName(rel.Person1Id)} و ${personName(rel.Person2Id)} همسر یکدیگرند.`
      );
      return;
    }

    if (rel.RelationType === 'Sibling') {
      if (rel.Person1Id !== focusId && rel.Person2Id !== focusId) return;
      var siblingId = rel.Person1Id === focusId ? rel.Person2Id : rel.Person1Id;
      var minSibling = Math.min(focusId, siblingId);
      var maxSibling = Math.max(focusId, siblingId);
      var siblingPerson = index.personById.get(siblingId);
      var siblingLabel = formatPairRelationLabel('Sibling', siblingPerson);
      addEdge(
        `Sibling:${minSibling}:${maxSibling}`,
        'Sibling',
        focusId,
        siblingId,
        siblingLabel,
        `${personName(siblingId)} ${cleanVerbLabel(siblingLabel)} ${personName(focusId)} است.`
      );
    }
  });

  // Ensure implied siblings/parents still get a visible link when a parent relation is stored on either side.
  parentIds.forEach(function (pid) {
    addParentEdge(pid, focusId);
  });
  childIds.forEach(function (cid) {
    addParentEdge(focusId, cid);
  });

  var edgeOrder: Record<FamilyEdgeType, number> = {
    Ancestor: 0,
    Sibling: 1,
    Spouse: 2,
    Parent: 3
  };
  edges.sort(function (a, b) {
    return edgeOrder[a.type] - edgeOrder[b.type];
  });

  return { focusId, nodes, edges };
}

function genderRank(gender: NormalizedGender): number {
  if (gender === 'male') return 0;
  if (gender === 'female') return 1;
  return 2;
}

function compareByBirthAndName(a: FamilyGraphNode, b: FamilyGraphNode, index: KinshipIndex): number {
  var pa = index.personById.get(a.personId);
  var pb = index.personById.get(b.personId);
  var ya = pa?.BirthYearInLHijri || 0;
  var yb = pb?.BirthYearInLHijri || 0;
  if (ya !== yb) return ya - yb;
  return (pa?.Name || '').localeCompare(pb?.Name || '', 'fa');
}

export function layoutFamilyGraph(
  model: FamilyGraphModel,
  index: KinshipIndex
): FamilyGraphLayout {
  var rowByGeneration = new Map<number, FamilyGraphNode[]>();
  model.nodes.forEach(function (node) {
    var list = rowByGeneration.get(node.generation);
    if (!list) {
      rowByGeneration.set(node.generation, [node]);
    } else {
      list.push(node);
    }
  });

  var orderedRowsByGeneration = new Map<number, FamilyGraphNode[]>();

  function orderParents(): void {
    var row = rowByGeneration.get(-1);
    if (!row) return;
    orderedRowsByGeneration.set(
      -1,
      [...row].sort(function (a, b) {
        var g = genderRank(a.gender) - genderRank(b.gender);
        if (g !== 0) return g;
        return compareByBirthAndName(a, b, index);
      })
    );
  }

  function orderFocusRow(): void {
    var row = rowByGeneration.get(0);
    if (!row) return;
    var focusNode = row.find(function (n) { return n.isFocus; });
    var spouses = row.filter(function (n) { return n.kind === 'spouse'; });
    var siblings = row
      .filter(function (n) { return n.kind === 'sibling'; })
      .sort(function (a, b) {
        var g = genderRank(a.gender) - genderRank(b.gender);
        if (g !== 0) return g;
        return compareByBirthAndName(a, b, index);
      });
    var half = Math.floor(siblings.length / 2);
    var ordered: FamilyGraphNode[] = [];
    siblings.slice(0, half).forEach(function (n) { ordered.push(n); });
    if (focusNode) ordered.push(focusNode);
    spouses.sort(function (a, b) { return compareByBirthAndName(a, b, index); });
    spouses.forEach(function (n) { ordered.push(n); });
    siblings.slice(half).forEach(function (n) { ordered.push(n); });
    row.forEach(function (n) {
      if (ordered.indexOf(n) === -1) ordered.push(n);
    });
    orderedRowsByGeneration.set(0, ordered);
  }

  function orderChildren(): void {
    var row = rowByGeneration.get(1);
    if (!row) return;
    orderedRowsByGeneration.set(
      1,
      [...row].sort(function (a, b) { return compareByBirthAndName(a, b, index); })
    );
  }

  function indexOfInOrderedGeneration(personId: number, generation: number): number {
    var row = orderedRowsByGeneration.get(generation);
    if (!row) return Number.MAX_SAFE_INTEGER;
    var idx = row.findIndex(function (n) { return n.personId === personId; });
    return idx === -1 ? Number.MAX_SAFE_INTEGER : idx;
  }

  function orderGrandparents(): void {
    var row = rowByGeneration.get(-2);
    if (!row) return;
    orderedRowsByGeneration.set(
      -2,
      [...row].sort(function (a, b) {
        function childIndex(node: FamilyGraphNode): number {
          var children = index.childIdsOf.get(node.personId) || [];
          var best = Number.MAX_SAFE_INTEGER;
          children.forEach(function (cid) {
            var idx = indexOfInOrderedGeneration(cid, -1);
            if (idx < best) best = idx;
          });
          return best;
        }
        var ca = childIndex(a);
        var cb = childIndex(b);
        if (ca !== cb) return ca - cb;
        var g = genderRank(a.gender) - genderRank(b.gender);
        if (g !== 0) return g;
        return compareByBirthAndName(a, b, index);
      })
    );
  }

  function orderGrandchildren(): void {
    var row = rowByGeneration.get(2);
    if (!row) return;
    orderedRowsByGeneration.set(
      2,
      [...row].sort(function (a, b) {
        function parentIndex(node: FamilyGraphNode): number {
          var parents = index.parentIdsOf.get(node.personId) || [];
          var best = Number.MAX_SAFE_INTEGER;
          parents.forEach(function (pid) {
            var idx = indexOfInOrderedGeneration(pid, 1);
            if (idx < best) best = idx;
          });
          return best;
        }
        var pa = parentIndex(a);
        var pb = parentIndex(b);
        if (pa !== pb) return pa - pb;
        return compareByBirthAndName(a, b, index);
      })
    );
  }

  orderParents();
  orderFocusRow();
  orderChildren();
  orderGrandparents();
  orderGrandchildren();

  var generations = Array.from(rowByGeneration.keys()).sort(function (a, b) { return a - b; });
  var orderedRows: FamilyGraphNode[][] = generations.map(function (gen) {
    var existing = orderedRowsByGeneration.get(gen);
    if (existing) return existing;
    var fallback = rowByGeneration.get(gen) || [];
    return [...fallback].sort(function (a, b) { return compareByBirthAndName(a, b, index); });
  });

  var maxRowWidth = 0;
  orderedRows.forEach(function (row) {
    var rowWidth = row.length * FAMILY_NODE_WIDTH + Math.max(0, row.length - 1) * NODE_GAP;
    if (rowWidth > maxRowWidth) maxRowWidth = rowWidth;
  });

  var totalWidth = Math.max(maxRowWidth + PADDING_X * 2, FAMILY_NODE_WIDTH + PADDING_X * 2);
  var totalHeight =
    PADDING_TOP +
    PADDING_BOTTOM +
    orderedRows.length * FAMILY_NODE_HEIGHT +
    Math.max(0, orderedRows.length - 1) * ROW_GAP;

  var positionedNodes: PositionedFamilyNode[] = [];
  var positionedById = new Map<number, PositionedFamilyNode>();

  orderedRows.forEach(function (row, rowIndex) {
    var rowWidth = row.length * FAMILY_NODE_WIDTH + Math.max(0, row.length - 1) * NODE_GAP;
    var startX = (totalWidth - rowWidth) / 2;
    var y = PADDING_TOP + rowIndex * (FAMILY_NODE_HEIGHT + ROW_GAP);
    row.forEach(function (node, colIndex) {
      var person = index.personById.get(node.personId);
      if (!person) return;
      var positioned: PositionedFamilyNode = {
        ...node,
        x: startX + colIndex * (FAMILY_NODE_WIDTH + NODE_GAP),
        y,
        person
      };
      positionedNodes.push(positioned);
      positionedById.set(node.personId, positioned);
    });
  });

  var positionedEdges: PositionedFamilyEdge[] = [];

  function cubicPoint(
    p0: number,
    p1: number,
    p2: number,
    p3: number,
    t: number
  ): number {
    var mt = 1 - t;
    return mt * mt * mt * p0 + 3 * mt * mt * t * p1 + 3 * mt * t * t * p2 + t * t * t * p3;
  }

  model.edges.forEach(function (edge) {
    var from = positionedById.get(edge.fromId);
    var to = positionedById.get(edge.toId);
    if (!from || !to) return;

    if (edge.type === 'Parent') {
      var fx = from.x + FAMILY_NODE_WIDTH / 2;
      var fy = from.y + FAMILY_NODE_HEIGHT;
      var tx = to.x + FAMILY_NODE_WIDTH / 2;
      var ty = to.y;
      if (ty <= from.y) {
        var cx = (from.x + FAMILY_NODE_WIDTH / 2 + to.x + FAMILY_NODE_WIDTH / 2) / 2;
        var cy = (from.y + FAMILY_NODE_HEIGHT / 2 + to.y + FAMILY_NODE_HEIGHT / 2) / 2;
        positionedEdges.push({
          ...edge,
          path: `M ${cx} ${cy} L ${tx} ${ty}`,
          labelX: cx,
          labelY: cy
        });
        return;
      }
      var midY = (fy + ty) / 2;
      positionedEdges.push({
        ...edge,
        path: `M ${fx} ${fy} C ${fx} ${midY}, ${tx} ${midY}, ${tx} ${ty}`,
        labelX: (fx + tx) / 2,
        labelY: midY
      });
      return;
    }

    if (edge.type === 'Ancestor') {
      var afx = from.x + FAMILY_NODE_WIDTH / 2;
      var afy = from.y + FAMILY_NODE_HEIGHT;
      var atx = to.x + FAMILY_NODE_WIDTH / 2;
      var aty = to.y;
      var spanY = aty - afy;
      var bow = (afx <= atx ? -1 : 1) * (42 + Math.abs(atx - afx) * 0.15);
      var c1x = afx + bow;
      var c1y = afy + spanY * 0.35;
      var c2x = atx + bow;
      var c2y = aty - spanY * 0.35;
      positionedEdges.push({
        ...edge,
        path: `M ${afx} ${afy} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${atx} ${aty}`,
        labelX: cubicPoint(afx, c1x, c2x, atx, 0.5),
        labelY: cubicPoint(afy, c1y, c2y, aty, 0.5)
      });
      return;
    }

    if (edge.type === 'Spouse') {
      var sameRowSpouse = Math.abs(from.y - to.y) < 1;
      if (!sameRowSpouse) {
        var sfx = from.x + FAMILY_NODE_WIDTH / 2;
        var sfy = from.y + FAMILY_NODE_HEIGHT / 2;
        var stx = to.x + FAMILY_NODE_WIDTH / 2;
        var sty = to.y + FAMILY_NODE_HEIGHT / 2;
        positionedEdges.push({
          ...edge,
          path: `M ${sfx} ${sfy} L ${stx} ${sty}`,
          labelX: (sfx + stx) / 2,
          labelY: (sfy + sty) / 2
        });
        return;
      }
      var sx1 = from.x + FAMILY_NODE_WIDTH / 2;
      var sx2 = to.x + FAMILY_NODE_WIDTH / 2;
      var sy = from.y;
      var spouseSpan = Math.abs(sx1 - sx2);
      var spouseArc = Math.min(76, 30 + spouseSpan * 0.1);
      var spouseMidX = (sx1 + sx2) / 2;
      positionedEdges.push({
        ...edge,
        path: `M ${sx1} ${sy} Q ${spouseMidX} ${sy - spouseArc}, ${sx2} ${sy}`,
        labelX: spouseMidX,
        labelY: sy - spouseArc / 2 - 10
      });
      return;
    }

    // Sibling
    var sameRowSibling = Math.abs(from.y - to.y) < 1;
    if (!sameRowSibling) {
      var bfx = from.x + FAMILY_NODE_WIDTH / 2;
      var bfy = from.y + FAMILY_NODE_HEIGHT / 2;
      var btx = to.x + FAMILY_NODE_WIDTH / 2;
      var bty = to.y + FAMILY_NODE_HEIGHT / 2;
      positionedEdges.push({
        ...edge,
        path: `M ${bfx} ${bfy} L ${btx} ${bty}`,
        labelX: (bfx + btx) / 2,
        labelY: (bfy + bty) / 2
      });
      return;
    }
    var bx1 = from.x + FAMILY_NODE_WIDTH / 2;
    var bx2 = to.x + FAMILY_NODE_WIDTH / 2;
    var by = from.y + FAMILY_NODE_HEIGHT;
    var siblingSpan = Math.abs(bx1 - bx2);
    var siblingArc = Math.min(62, 26 + siblingSpan * 0.06);
    var siblingMidX = (bx1 + bx2) / 2;
    positionedEdges.push({
      ...edge,
      path: `M ${bx1} ${by} Q ${siblingMidX} ${by + siblingArc}, ${bx2} ${by}`,
      labelX: siblingMidX,
      labelY: by + siblingArc / 2 + 11
    });
  });

  return {
    width: totalWidth,
    height: totalHeight,
    nodes: positionedNodes,
    edges: positionedEdges
  };
}
