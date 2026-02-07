from reportlab.pdfgen import canvas

def create_pdf(path):
    c = canvas.Canvas(path)
    c.drawString(100, 750, "Hello World from PDF!")
    c.save()

if __name__ == "__main__":
    create_pdf("dummy.pdf")
