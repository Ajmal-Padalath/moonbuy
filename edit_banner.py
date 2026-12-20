from PIL import Image, ImageDraw
import sys

try:
    img = Image.open('public/hero-jewellery.png').convert('RGB')
    w, h = img.size
    
    # Text region bounding box (approximate based on image)
    # The image is wide. Text is on the left.
    # We will grab a large patch of the clean background color from just below the text.
    bg_color = (235, 226, 212) # Approximate hex #EBE2D4
    
    # Create a new image to operate on
    out = img.copy()
    draw = ImageDraw.Draw(out)
    
    # 1. Paint over the existing text with a solid color
    # The text is approximately from x=100 to x=600, y=150 to y=550 (guessing)
    # We will just paint a rectangle over the text area, but let's try to grab a patch from the image to make it seamless
    
    patch = img.crop((100, int(h*0.8), 600, int(h*0.9))) 
    # Just draw a solid rectangle matching the background
    # Let's get the average color of a patch near the text
    sample = img.crop((150, 150, 160, 160))
    bg_color = sample.getpixel((0,0))
    
    # Draw rectangle over text
    draw.rectangle([100, 150, 700, 600], fill=bg_color)
    
    # 2. Crop the original text
    text_crop = img.crop((100, 150, 700, 600))
    
    # 3. Resize the text to be smaller (e.g. 70%)
    tw, th = text_crop.size
    new_tw, new_th = int(tw * 0.7), int(th * 0.7)
    text_resized = text_crop.resize((new_tw, new_th), Image.Resampling.LANCZOS)
    
    # 4. Paste it back, centered in the original box
    paste_x = 100 + (tw - new_tw) // 2
    paste_y = 150 + (th - new_th) // 2
    out.paste(text_resized, (paste_x, paste_y))
    
    out.save('public/hero-jewellery-edited.png')
    print("Saved public/hero-jewellery-edited.png")
    
except Exception as e:
    print(f"Error: {e}")
