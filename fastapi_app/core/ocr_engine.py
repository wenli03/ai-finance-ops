import pytesseract
from pdf2image import convert_from_path
from PIL import Image


class OCREngine:
    def extract_text(self, file_path: str) -> str:
        if file_path.lower().endswith(".pdf"):
            images = convert_from_path(file_path, dpi=300)
            texts = []
            for img in images:
                text = pytesseract.image_to_string(img, lang="chi_sim+eng")
                texts.append(text)
            return "\n".join(texts)
        else:
            img = Image.open(file_path)
            return pytesseract.image_to_string(img, lang="chi_sim+eng")


ocr_engine = OCREngine()