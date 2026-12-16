import path from 'node:path';

const normalize = (value) =>
  value.replaceAll('\\', '/').replace(/\.(tsx?|jsx?)$/, '');

export const architectureRule = {
  meta: {
    type: 'problem',
    messages: {
      boundary:
        'Import violates the app → features → shared boundary or feature public API.',
    },
    schema: [],
  },
  create(context) {
    const file = normalize(context.filename);
    const root = normalize(path.resolve(process.cwd(), 'src'));
    const source = file.startsWith(`${root}/`)
      ? file.slice(root.length + 1)
      : '';
    const sourceLayer = source.split('/')[0];
    function check(node, specifier) {
      if (
        typeof specifier !== 'string' ||
        (!specifier.startsWith('@/') && !specifier.startsWith('.'))
      )
        return;
      const target = normalize(
        specifier.startsWith('@/')
          ? path.resolve(root, specifier.slice(2))
          : path.resolve(path.dirname(file), specifier),
      );
      if (!target.startsWith(`${root}/`)) return;
      const dest = target.slice(root.length + 1);
      const destLayer = dest.split('/')[0];
      const specialMock =
        dest.startsWith('features/') && /\/api\/mocks$/.test(dest);
      const handlerException =
        source === 'shared/lib/msw/handlers' && specialMock;
      const srcFeature =
        sourceLayer === 'features' ? source.split('/')[1] : undefined;
      const destFeature =
        destLayer === 'features' ? dest.split('/')[1] : undefined;
      const publicFeature =
        destFeature &&
        (dest === `features/${destFeature}` ||
          dest === `features/${destFeature}/index`);
      const invalid =
        (specialMock && !handlerException) ||
        (sourceLayer === 'shared' &&
          destLayer !== 'shared' &&
          !handlerException) ||
        (sourceLayer === 'features' &&
          (destLayer === 'app' ||
            (destLayer === 'features' && srcFeature !== destFeature))) ||
        (sourceLayer === 'app' && destLayer === 'features' && !publicFeature);
      if (invalid) context.report({ node, messageId: 'boundary' });
    }
    return {
      ImportDeclaration(node) {
        check(node, node.source.value);
      },
      ExportNamedDeclaration(node) {
        if (node.source) check(node, node.source.value);
      },
      ExportAllDeclaration(node) {
        check(node, node.source.value);
      },
      ImportExpression(node) {
        if (node.source.type === 'Literal') check(node, node.source.value);
        else context.report({ node, messageId: 'boundary' });
      },
      CallExpression(node) {
        if (
          node.callee.type === 'Identifier' &&
          node.callee.name === 'require'
        ) {
          if (node.arguments[0]?.type === 'Literal')
            check(node, node.arguments[0].value);
          else context.report({ node, messageId: 'boundary' });
        }
      },
    };
  },
};
