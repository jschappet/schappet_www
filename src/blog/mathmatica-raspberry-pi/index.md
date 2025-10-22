---
title: Mathmatica Raspberry Pi
authors:
  - name: James Schappet
    url: https://www.schappet.com/author/jschappet/
    avatarUrl: https://secure.gravatar.com/avatar/14c6e3797fac517d2ac5b19091c74be5792e0ee30d3a0049d51faf91533829f8?s=96&d=mm&r=g
date: 2013-11-21T21:46:15.000Z
metadata:
  categories:
    - Technical
  uuid: 11ty/import::wordpress::http://www.schappet.com/?p=250
  type: wordpress
  url: https://www.schappet.com/mathmatica-raspberry-pi/
tags:
  - technical
  - blog
description: ''
---
If you like me want to run Mathmatica, now available on the Raspberry Pi, but you don’t have your Pi connected to a monitor, you can try this:

 

```
/opt/Wolfram/WolframEngine/10.0/Executables/math
In\[1\]:= Print\["Hello World"\]                                                                                                 
Hello World
```

Then of course, you can add this to your path:

```
export PATH=$PATH:/opt/Wolfram/WolframEngine/10.0/Executables
```