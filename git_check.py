import subprocess
import sys

def run_git():
    try:
        result = subprocess.run(['git', 'log', '-n', '2', '--stat'], 
                              cwd=r'c:\Users\siddartha\Downloads\KYC',
                              capture_output=True, text=True)
        print(result.stdout)
        print(result.stderr)
        
        result2 = subprocess.run(['git', 'show', '7096c4952e36822ffb76b2664a5ca1f14f9a21cd:backend/src/controllers/otpController.ts'], 
                              cwd=r'c:\Users\siddartha\Downloads\KYC',
                              capture_output=True, text=True)
        lines = result2.stdout.split('\n')
        for i, line in enumerate(lines[25:35]):
            print(f"{i+26}: {line}")
            
    except Exception as e:
        print(e)

run_git()
