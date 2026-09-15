"""Gera o Precificador.xlsx pelo gerador fallback (openpyxl).

Uso:
    python src/build_workbook.py [--out CAMINHO]

Sem --out, grava em `Precificador_fallback.xlsx` na raiz do projeto (preserva
o arquivo do build primário, gerado por src/build_workbook.ps1 via officecli).
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from precificador_builder.builder import WorkbookBuilder  # noqa: E402


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--out", default=None, help="caminho de saída do .xlsx")
    args = ap.parse_args()

    out = Path(args.out) if args.out else (
        Path(__file__).resolve().parent.parent / "Precificador_fallback.xlsx")
    WorkbookBuilder().build_all().save(str(out))
    print(f"[build-fallback] OK -> {out}")


if __name__ == "__main__":
    main()