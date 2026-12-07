import { LanguageDescription } from '@codemirror/language';

export { codeHighlightStyle } from '@/lib/codeTheme';

export async function languageForFile(path: string) {
  const extension = path.split('.').pop()?.toLowerCase();
  switch (extension) {
    case 'js':
    case 'jsx':
    case 'ts':
    case 'tsx': {
      const { javascript } = await import('@codemirror/lang-javascript');
      return javascript({ typescript: extension.startsWith('ts'), jsx: extension.endsWith('x') });
    }
    case 'json': return (await import('@codemirror/lang-json')).json();
    case 'md':
    case 'markdown': {
      const [{ markdown, markdownLanguage }, { languages }] = await Promise.all([
        import('@codemirror/lang-markdown'), import('@codemirror/language-data'),
      ]);
      return markdown({ base: markdownLanguage, codeLanguages: languages });
    }
    case 'rs': return (await import('@codemirror/lang-rust')).rust();
    default: {
      const { languages } = await import('@codemirror/language-data');
      const filename = path.split(/[\\/]/).pop() ?? path;
      const language = LanguageDescription.matchFilename(languages, filename);
      return language?.load();
    }
  }
}
