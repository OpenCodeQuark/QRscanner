"""Check 64-bit ELF LOAD segment alignment in the release bundle."""
import struct
import sys
import zipfile

archive = sys.argv[1]
checked = 0
with zipfile.ZipFile(archive) as bundle:
    for name in bundle.namelist():
        if not name.endswith(".so") or not any(
            f"/lib/{abi}/" in name for abi in ("arm64-v8a", "x86_64")
        ):
            continue
        binary = bundle.read(name)
        if binary[:6] != b"\x7fELF\x02\x01":
            raise SystemExit(f"Unexpected ELF format: {name}")
        phoff = struct.unpack_from("<Q", binary, 32)[0]
        phentsize, phnum = struct.unpack_from("<HH", binary, 54)
        for index in range(phnum):
            offset = phoff + index * phentsize
            p_type = struct.unpack_from("<I", binary, offset)[0]
            if p_type == 1:  # PT_LOAD
                alignment = struct.unpack_from("<Q", binary, offset + 48)[0]
                if alignment < 16384:
                    raise SystemExit(f"16 KB ELF alignment required: {name}")
                checked += 1
if checked == 0:
    raise SystemExit("No 64-bit native LOAD segments found")
print(f"Verified 16 KB alignment for {checked} native LOAD segments")
