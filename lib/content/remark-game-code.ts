const GAME_COMPONENTS = new Set([
  'CompilerFight',
  'PredictIt',
  'BuildIt',
  'RunnableCode',
]);

const SUPPORTED_LANGS = new Set(['rust', 'toml', 'bash']);

interface MdxJsxAttribute {
  type: 'mdxJsxAttribute';
  name: string;
  value: string;
}

interface AstNode {
  type: string;
  name?: string;
  lang?: string | null;
  value?: string;
  attributes?: MdxJsxAttribute[];
  children?: AstNode[];
}

function walk(node: AstNode) {
  if (
    (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') &&
    node.name &&
    GAME_COMPONENTS.has(node.name) &&
    Array.isArray(node.children)
  ) {
    const fenceIdx = node.children.findIndex(
      (child) =>
        child.type === 'code' &&
        typeof child.lang === 'string' &&
        SUPPORTED_LANGS.has(child.lang.toLowerCase())
    );

    if (fenceIdx !== -1) {
      const fence = node.children[fenceIdx];
      const rawCode = fence.value ?? '';
      node.attributes = node.attributes ?? [];

      const existingIdx = node.attributes.findIndex((a) => a.name === 'code');
      const attr: MdxJsxAttribute = {
        type: 'mdxJsxAttribute',
        name: 'code',
        value: rawCode,
      };
      if (existingIdx !== -1) {
        node.attributes[existingIdx] = attr;
      } else {
        node.attributes.push(attr);
      }

      node.children.splice(fenceIdx, 1);
    }
  }

  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      walk(child);
    }
  }
}

export function remarkGameCode() {
  return (tree: AstNode) => {
    walk(tree);
  };
}

