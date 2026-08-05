import os
import re
import base64
import shutil

SITE_DIR = 'site'
PROD_DIR = 'production'

if os.path.exists(PROD_DIR):
    shutil.rmtree(PROD_DIR)
shutil.copytree(SITE_DIR, PROD_DIR)

def obfuscate_js(match):
    tag_start = match.group(1)
    js_code = match.group(2)
    tag_end = match.group(3)
    
    # Ignore completely empty scripts or src imports (like html5-qrcode)
    if not js_code.strip() or 'src=' in tag_start:
        return match.group(0)
    
    # Scramble the code into base64 and wrap it in an eval
    encoded = base64.b64encode(js_code.encode('utf-8')).decode('utf-8')
    obfuscated_payload = f"eval(decodeURIComponent(escape(atob('{encoded}'))));"
    
    return f'{tag_start}\n{obfuscated_payload}\n{tag_end}'

html_files = ['index.html', 'admin.html', 'scanner.html']

for filename in html_files:
    filepath = os.path.join(PROD_DIR, filename)
    if os.path.exists(filepath):
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Find any <script...> ... </script>
        pattern = re.compile(r'(<script[^>]*>)(.*?)(</script>)', re.DOTALL)
        new_content = pattern.sub(obfuscate_js, content)
        
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(new_content)
            
print("Build complete! Obfuscated files are in the 'production/' folder.")
