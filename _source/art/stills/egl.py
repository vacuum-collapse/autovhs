from ctypes import *
from pathlib import Path
import re,sys
D=CDLL('libEGL.so.1')
try:G=CDLL('libGLESv2.so.2')
except OSError:G=CDLL('libGL.so.1')  # Mesa GLVND exposes the ES entry points there too.
def func(lib,name,restype,*args):
 fn=getattr(lib,name)
 fn.restype=restype
 fn.argtypes=args
 return fn
P=c_void_p;I=c_int;U=c_uint;A=POINTER(I);S=c_char_p
display=func(D,'eglGetPlatformDisplay',P,U,P,P)(0x31DD,None,None)
assert func(D,'eglInitialize',I,P,A,A)(display,None,None)
assert func(D,'eglBindAPI',I,U)(0x30a0)
config=P();n=I()
assert func(D,'eglChooseConfig',I,P,A,POINTER(P),I,A)(display,(I*5)(0x3033,1,0x3040,0x40,0x3038),byref(config),1,byref(n))
context=func(D,'eglCreateContext',P,P,P,P,A)(display,config,None,(I*3)(0x3098,3,0x3038))
assert func(D,'eglMakeCurrent',I,P,P,P,P)(display,None,None,context)
print(func(G,'glGetString',S,U)(0x1f02))
