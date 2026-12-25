// The few symbols that Clang's Windows code expects from Microsoft's C runtime.
// MinGW-w64 has the same parts under other names.
.text
.globl __chkstk
.globl ___chkstk_ms
// Touches every page of a new stack frame. The size is in rax, and all registers survive.
__chkstk:
___chkstk_ms:
  pushq %rcx
  pushq %rax
  leaq 24(%rsp), %rcx
1:
  cmpq $0x1000, %rax
  jbe 2f
  subq $0x1000, %rcx
  testq %rcx, (%rcx)
  subq $0x1000, %rax
  jmp 1b
2:
  subq %rax, %rcx
  testq %rcx, (%rcx)
  popq %rax
  popq %rcx
  ret

.data
.globl _fltused
_fltused:
  .long 0x9875
// No constructors: the lists only have their start and end marks.
.p2align 3
.globl __CTOR_LIST__
__CTOR_LIST__:
  .quad -1, 0
.globl __DTOR_LIST__
__DTOR_LIST__:
  .quad -1, 0
