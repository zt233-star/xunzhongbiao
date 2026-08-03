#!/usr/bin/env python3
"""SSH 远程命令执行工具 - 浔众标服务器部署"""
import sys
import paramiko
import time

HOST = "140.143.242.91"
USER = "ubuntu"
PASS = "ZTqian930702+"

def run(cmd, timeout=120):
    """执行远程命令并打印输出"""
    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    try:
        client.connect(HOST, username=USER, password=PASS, timeout=15, allow_agent=False, look_for_keys=False)
    except paramiko.AuthenticationException:
        # 尝试 root 用户（部分腾讯云镜像默认用 root）
        try:
            client.connect(HOST, username="root", password=PASS, timeout=15, allow_agent=False, look_for_keys=False)
        except Exception as e2:
            print(f"[ERROR] ubuntu 和 root 都无法登录: {e2}", file=sys.stderr)
            sys.exit(1)
    
    stdin, stdout, stderr = client.exec_command(cmd, timeout=timeout, get_pty=True)
    
    # 实时输出
    while not stdout.channel.exit_status_ready():
        if stdout.channel.recv_ready():
            data = stdout.channel.recv(4096).decode('utf-8', errors='replace')
            sys.stdout.write(data)
            sys.stdout.flush()
        time.sleep(0.1)
    
    # 读取剩余输出
    remaining = stdout.read().decode('utf-8', errors='replace')
    if remaining:
        sys.stdout.write(remaining)
    
    err = stderr.read().decode('utf-8', errors='replace')
    if err:
        sys.stderr.write(err)
    
    exit_code = stdout.channel.exit_status
    client.close()
    sys.exit(exit_code)

def upload(local_path, remote_path):
    """上传文件到服务器"""
    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    try:
        client.connect(HOST, username=USER, password=PASS, timeout=15, allow_agent=False, look_for_keys=False)
    except:
        client.connect(HOST, username="root", password=PASS, timeout=15, allow_agent=False, look_for_keys=False)
    
    sftp = client.open_sftp()
    sftp.put(local_path, remote_path)
    sftp.close()
    client.close()
    print(f"[OK] 已上传 {local_path} -> {remote_path}")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("用法: ssh_run.py <command>  |  ssh_run.py upload <local> <remote>")
        sys.exit(1)
    
    if sys.argv[1] == "upload":
        upload(sys.argv[2], sys.argv[3])
    else:
        run(sys.argv[1])
