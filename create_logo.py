from PIL import Image, ImageDraw, ImageFont
import os

def create_kapil_logo():
    # Brand Colors
    YELLOW = (255, 240, 0) # Bright Yellow
    BLUE = (0, 51, 153)    # Deep Blue
    RED = (204, 0, 0)      # Red

    # Dimensions
    width = 400
    height = 500
    img = Image.new('RGB', (width, height), color=YELLOW)
    d = ImageDraw.Draw(img)

    # Draw generic figures (Abstract)
    # Center: Blue Figure
    d.ellipse([160, 80, 240, 160], fill=BLUE) # Head
    d.polygon([(160, 170), (240, 170), (220, 350), (180, 350)], fill=BLUE) # Body

    # Left: Red Figure
    d.ellipse([60, 100, 140, 180], fill=RED) # Head
    d.polygon([(60, 190), (140, 190), (120, 350), (80, 350)], fill=RED) # Body

    # Right: Red Figure
    d.ellipse([260, 100, 340, 180], fill=RED) # Head
    d.polygon([(260, 190), (340, 190), (320, 350), (280, 350)], fill=RED) # Body

    # Draw "Holding Hands" (Simple lines/shapes connecting)
    d.line([(140, 220), (160, 220)], fill=BLUE, width=10)
    d.line([(240, 220), (260, 220)], fill=BLUE, width=10)

    # Top Line (Red)
    d.rectangle([50, 40, 350, 60], fill=RED)

    # Bottom Line (Red)
    d.rectangle([50, 370, 350, 390], fill=RED)

    # Text: KAPIL
    # Since we might not have a font, we'll try to load default or draw simplistic
    try:
        font = ImageFont.truetype("arial.ttf", 60)
        d.text((110, 400), "KAPIL", fill=BLUE, font=font)
        font_sm = ImageFont.truetype("arial.ttf", 40)
        d.text((120, 460), "GROUP", fill=RED, font=font_sm)
    except IOError:
        # Fallback if no font
        d.rectangle([100, 410, 300, 450], fill=BLUE) # Box for text
        d.rectangle([120, 460, 280, 490], fill=RED)  # Box for text

    # Save
    output_path = os.path.join("app", "static", "images", "kapil_group_logo.png")
    img.save(output_path)
    print(f"Created {output_path}")

if __name__ == "__main__":
    create_kapil_logo()
