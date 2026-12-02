"""CLI: python -m politicle_pipeline <command>. See knowledge/content-pipeline.md."""

from __future__ import annotations

import argparse
import sys
from pathlib import Path


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="politicle_pipeline", description="Politicle content pipeline")
    sub = parser.add_subparsers(dest="command", required=True)

    p = sub.add_parser("brief", help="[local] write a drafting brief for Claude Code")
    p.add_argument("--date", required=True, help="puzzle date, YYYY-MM-DD")

    p = sub.add_parser("check-draft", help="[local] check a drafted JSON file against the content rules")
    p.add_argument("file", type=Path)

    p = sub.add_parser("ingest", help="[local] randomise order and append a checked draft to the sheet (status=draft)")
    p.add_argument("file", type=Path)

    sub.add_parser("tier", help="[actions] pageview tiering for untiered draft prompts")
    sub.add_parser("aliases", help="[actions] add Wikidata aliases to non-approved rows")

    p = sub.add_parser("validate", help="[actions] validate the whole sheet")
    p.add_argument("--require-buffer", action="store_true", help="fail when fewer than 14 approved days lie ahead")

    sub.add_parser("sort", help="[actions] order rows by date, prompt, then rarity (Citizen to President)")

    p = sub.add_parser("sync", help="[actions] tier, aliases, sort, then validate")
    p.add_argument("--require-buffer", action="store_true")

    args = parser.parse_args(argv)

    if args.command == "brief":
        from .drafting import write_brief

        print(f"Wrote {write_brief(args.date)}")
        return 0

    if args.command in ("check-draft", "ingest"):
        from .drafting import check_draft, draft_to_rows, load_draft

        draft = load_draft(args.file)
        problems = check_draft(draft)
        for problem in problems:
            print(f"PROBLEM: {problem}")
        if problems:
            return 1
        if args.command == "check-draft":
            print("Draft OK.")
            return 0
        from . import sheet

        rows = draft_to_rows(draft)
        sheet.append_rows(rows)
        print(f"Appended {len(rows)} row(s) for {draft['date']} with status 'draft'.")
        sheet.sort_sheet()
        return 0

    if args.command == "tier":
        from . import tiering

        tiering.run()
        return 0

    if args.command == "aliases":
        from . import aliases

        aliases.run()
        return 0

    if args.command == "sort":
        from . import sheet

        print("Sorted." if sheet.sort_sheet() else "Already in order.")
        return 0

    from . import validate

    if args.command == "sync":
        from . import aliases, sheet, tiering

        tiering.run()
        aliases.run()
        sheet.sort_sheet()
    return validate.run(require_buffer=args.require_buffer)


if __name__ == "__main__":
    sys.exit(main())
