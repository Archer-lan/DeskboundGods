"""List Windows display adapters for a disposable test process. No configuration writes."""
from ctypes import (Structure, WINFUNCTYPE, POINTER, WinDLL, byref, cast,
                    c_void_p, c_wchar, c_uint, c_long, c_size_t, c_ubyte)
from uuid import UUID
import json

class Description(Structure):
    _fields_=[('name',c_wchar*128),('vendor',c_uint),('device',c_uint),('subsystem',c_uint),
              ('revision',c_uint),('video',c_size_t),('system',c_size_t),('shared',c_size_t),
              ('low',c_uint),('high',c_long),('flags',c_uint)]

def method(ptr,index,*args):
    table=cast(ptr,POINTER(POINTER(c_void_p))).contents
    return WINFUNCTYPE(c_long,c_void_p,*args)(table[index])

def check(result):
    if result<0:raise OSError('DXGI error '+hex(result & 0xffffffff))

def adapters():
    factory=c_void_p()
    guid=(c_ubyte*16).from_buffer_copy(UUID('770AAE78-F26F-4DBA-A829-253C83D1B387').bytes_le)
    create=WinDLL('dxgi').CreateDXGIFactory1
    create.argtypes=[c_void_p,POINTER(c_void_p)]
    create.restype=c_long
    check(create(guid,byref(factory)))
    try:
        enum=method(factory,12,c_uint,POINTER(c_void_p))
        for i in range(32):
            ptr=c_void_p()
            hr=enum(factory,i,byref(ptr))
            if hr & 0xffffffff==0x887A0002:break
            check(hr)
            try:
                desc=Description()
                check(method(ptr,10,POINTER(Description))(ptr,byref(desc)))
                if not (desc.flags & 2):
                    yield dict(name=desc.name,device=desc.device,vendor=desc.vendor,
                               luid=f'{desc.high},{desc.low}',dedicatedMiB=desc.video//1048576)
            finally:method(ptr,2)(ptr)
    finally:method(factory,2)(factory)

if __name__=='__main__':print(json.dumps(list(adapters())))

