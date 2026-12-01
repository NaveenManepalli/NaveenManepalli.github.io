/** Mono section index, e.g. "//02.00 SEC_WORK  INDEX [02/04]". Opened by an agent like everything else. */
export function SectionLabel({ n, name, total = 4 }: { n: number; name: string; total?: number }) {
  const nn = String(n).padStart(2, '0');
  return (
    <div className="seclabel" data-reveal="type">
      //{nn}.00 SEC_{name} <b>INDEX [{nn}/{String(total).padStart(2, '0')}]</b>
    </div>
  );
}
