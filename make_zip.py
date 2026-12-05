"""Create a submission containing source only; exclude accounts, sessions and caches."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile


def main():
    root = Path(__file__).resolve().parent
    output = root.parent / 'TransitIn_Tugas12_FE_BE.zip'
    excluded_dirs = {'.git', '__pycache__', '.venv', 'node_modules', 'test-results'}
    files = []
    for path in root.rglob('*'):
        rel = path.relative_to(root)
        if not path.is_file() or any(p in excluded_dirs for p in rel.parts):
            continue
        if rel.parts[:2] == ('backend', 'data'):
            continue
        if path.suffix in {'.pyc', '.pyo', '.zip', '.sqlite3', '.db'} or path.name.startswith('.env'):
            continue
        if path.name in {'.DS_Store', 'Thumbs.db'}:
            continue
        files.append((path, rel))
    with ZipFile(output, 'w', ZIP_DEFLATED) as archive:
        for path, rel in sorted(files):
            archive.write(path, rel.as_posix())
    print(f'Created {output} ({len(files)} files)')


if __name__ == '__main__':
    main()
