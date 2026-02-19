"""
==============================================================================
CONVERT_TO_PDF.PY - Markdown to PDF Converter
==============================================================================

PURPOSE:
    This script converts a Markdown documentation file (PROJECT_DOCUMENTATION.md)
    into a professionally styled PDF document.

FLOW:
    1. Read the Markdown file content
    2. Convert Markdown syntax to HTML using the 'markdown' library
    3. Wrap the HTML in a styled template (CSS for fonts, colors, tables, etc.)
    4. Use WeasyPrint to render the styled HTML into a PDF file

DEPENDENCIES:
    - markdown: Converts Markdown text to HTML
    - weasyprint: Converts HTML/CSS to PDF (requires GTK libraries on Windows)

USAGE:
    python convert_to_pdf.py
    
    This will create 'PROJECT_DOCUMENTATION.pdf' in the same directory.
==============================================================================
"""

# -----------------------------------------------------------------------------
# STEP 1: IMPORT REQUIRED LIBRARIES
# -----------------------------------------------------------------------------
import markdown          # Library to parse Markdown syntax into HTML
from weasyprint import HTML, CSS  # Library to convert HTML/CSS to PDF
import os               # OS utilities (not actively used here, but available)

# -----------------------------------------------------------------------------
# STEP 2: READ THE SOURCE MARKDOWN FILE
# -----------------------------------------------------------------------------
# Open the documentation file in read mode with UTF-8 encoding
# This ensures special characters and emojis are properly handled
with open('PROJECT_DOCUMENTATION.md', 'r', encoding='utf-8') as f:
    md_content = f.read()  # Store the entire file content as a string

# Convert markdown to HTML
html_content = markdown.markdown(md_content, extensions=['tables', 'fenced_code', 'toc'])

# Add CSS styling
styled_html = f"""
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body {{
            font-family: 'Segoe UI', Arial, sans-serif;
            line-height: 1.6;
            max-width: 800px;
            margin: 0 auto;
            padding: 40px;
            color: #333;
        }}
        h1 {{
            color: #2563eb;
            border-bottom: 3px solid #2563eb;
            padding-bottom: 10px;
            page-break-before: always;
        }}
        h1:first-of-type {{
            page-break-before: avoid;
        }}
        h2 {{
            color: #1d4ed8;
            margin-top: 30px;
        }}
        h3 {{
            color: #3b82f6;
        }}
        table {{
            border-collapse: collapse;
            width: 100%;
            margin: 20px 0;
        }}
        th, td {{
            border: 1px solid #ddd;
            padding: 10px;
            text-align: left;
        }}
        th {{
            background-color: #2563eb;
            color: white;
        }}
        tr:nth-child(even) {{
            background-color: #f8fafc;
        }}
        code {{
            background-color: #f1f5f9;
            padding: 2px 6px;
            border-radius: 4px;
            font-family: 'Consolas', monospace;
        }}
        pre {{
            background-color: #1e293b;
            color: #e2e8f0;
            padding: 15px;
            border-radius: 8px;
            overflow-x: auto;
            font-size: 12px;
        }}
        pre code {{
            background-color: transparent;
            color: inherit;
        }}
        hr {{
            border: none;
            border-top: 2px solid #e2e8f0;
            margin: 30px 0;
        }}
        .title-page {{
            text-align: center;
            margin-top: 200px;
        }}
        @page {{
            margin: 2cm;
        }}
    </style>
</head>
<body>
{html_content}
</body>
</html>
"""

# Generate PDF
HTML(string=styled_html).write_pdf('PROJECT_DOCUMENTATION.pdf')

print("✅ PDF created successfully: PROJECT_DOCUMENTATION.pdf")
