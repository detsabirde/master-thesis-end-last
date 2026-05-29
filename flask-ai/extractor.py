import pdfplumber
import docx
import os


def extract_text(file_path):
    """
    Reads a CV file from disk and returns its full text as a string.
    Supports PDF and DOCX formats.

    Parameters:
        file_path (str): path to the file, e.g. "uploads/cvs/1720000000-john.pdf"

    Returns:
        str: the extracted text, or raises an exception if the file can't be read
    """

    if not os.path.exists(file_path):
        raise FileNotFoundError(f"File not found: {file_path}")

    extension = os.path.splitext(file_path)[1].lower()  # ".pdf" or ".docx"

    if extension == ".pdf":
        return _extract_from_pdf(file_path)

    elif extension == ".docx":
        return _extract_from_docx(file_path)

    else:
        raise ValueError(f"Unsupported file format: {extension}. Only PDF and DOCX are allowed.")


def _extract_from_pdf(file_path):
    """
    Uses pdfplumber to extract text from each page of a PDF.
    pdfplumber handles multi-column layouts better than most alternatives.
    """
    text = ""

    with pdfplumber.open(file_path) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text()
            if page_text:                       # some pages might be images (scanned CV)
                text += page_text + "\n"

    if not text.strip():
        raise ValueError("Could not extract text from PDF. The file may be a scanned image.")

    return text


def _extract_from_docx(file_path):
    """
    Uses python-docx to extract text from each paragraph of a DOCX file.
    """
    doc = docx.Document(file_path)

    # Each paragraph is a block of text — we join them with newlines
    text = "\n".join([para.text for para in doc.paragraphs if para.text.strip()])

    if not text.strip():
        raise ValueError("Could not extract text from DOCX. The file appears to be empty.")

    return text
