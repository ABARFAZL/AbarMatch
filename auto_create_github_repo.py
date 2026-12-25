import subprocess
import urllib.request
import json
import os
import sys

PROXY_URL = "socks5://127.0.0.1:2080"
REPO_NAME = "AbarMatch"
REPO_DESC = "AbarMatch - AI Cognitive Matching & Discovery Platform for Telegram"

def get_github_token():
    p = subprocess.Popen(['git', 'credential', 'fill'], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    out, _ = p.communicate(input='protocol=https\nhost=github.com\n\n')
    data = dict(l.split('=', 1) for l in out.strip().split('\n') if '=' in l)
    return data.get('password')

def create_and_push_repo():
    token = get_github_token()
    if not token:
        print("ERROR: GitHub token not found in Credential Manager!")
        return False

    opener = urllib.request.build_opener(
        urllib.request.ProxyHandler({'https': PROXY_URL, 'http': PROXY_URL})
    )

    # 1. Check if repo exists
    check_url = f"https://api.github.com/repos/ABARFAZL/{REPO_NAME}"
    req_check = urllib.request.Request(
        check_url,
        headers={'Authorization': f'Bearer {token}', 'User-Agent': 'AbarMatch-Deployer', 'Accept': 'application/vnd.github.v3+json'}
    )
    
    repo_exists = False
    try:
        res = opener.open(req_check)
        if res.getcode() == 200:
            print(f"Repository {REPO_NAME} already exists on GitHub!")
            repo_exists = True
    except urllib.error.HTTPError as e:
        if e.code == 404:
            repo_exists = False
        else:
            print(f"Warning on repo check: {e}")

    # 2. Create repo if not exists
    if not repo_exists:
        print(f"Creating new repository '{REPO_NAME}' on GitHub for user ABARFAZL...")
        create_url = "https://api.github.com/user/repos"
        payload = json.dumps({
            "name": REPO_NAME,
            "description": REPO_DESC,
            "private": False,
            "auto_init": False
        }).encode('utf-8')

        req_create = urllib.request.Request(
            create_url,
            data=payload,
            headers={
                'Authorization': f'Bearer {token}',
                'User-Agent': 'AbarMatch-Deployer',
                'Accept': 'application/vnd.github.v3+json',
                'Content-Type': 'application/json'
            }
        )
        try:
            res = opener.open(req_create)
            print("SUCCESS: GitHub repository created successfully!")
        except Exception as e:
            print(f"ERROR creating repo: {e}")
            return False

    # 3. Update Git remote origin
    new_remote_url = f"https://github.com/ABARFAZL/{REPO_NAME}.git"
    print(f"Setting git remote origin to {new_remote_url}...")
    subprocess.run(["git", "remote", "set-url", "origin", new_remote_url], check=False)

    # 4. Git Push
    print("Pushing current code to origin main...")
    # Set proxy in git if needed
    env = os.environ.copy()
    env["HTTPS_PROXY"] = PROXY_URL
    env["HTTP_PROXY"] = PROXY_URL

    push_res = subprocess.run(["git", "push", "-u", "origin", "main"], env=env, capture_output=True, text=True)
    print("Push output:", push_res.stdout)
    if push_res.returncode != 0:
        print("Push error:", push_res.stderr)
        # Try push without proxy if failed
        print("Retrying push with system default proxy...")
        push_retry = subprocess.run(["git", "push", "-u", "origin", "main", "--force"], capture_output=True, text=True)
        print("Retry push output:", push_retry.stdout)
        print("Retry push error:", push_retry.stderr)
        return push_retry.returncode == 0
    else:
        print(">>> SUCCESS: CODE PUSHED TO GITHUB REPOSITORY! <<<")
        return True

if __name__ == "__main__":
    success = create_and_push_repo()
    print("Finished:", success)
