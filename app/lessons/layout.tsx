// KaTeX styles only on routes that show maths (PLAN §3.6); fonts load only when a glyph needs them.
import 'katex/dist/katex.min.css';

export default function LessonsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
