# make.fun Boost entry — 17 Dec

![make.fun](https://make.fun/badge/boost-x-daily-20261216-2000.svg)
![rank](https://make.fun/badge/boost-x-daily-20261216-2000/yuanyantao214-maker/boost-x-20261217/rank.svg)
![reward](https://make.fun/badge/boost-x-daily-20261216-2000/yuanyantao214-maker/boost-x-20261217/reward.svg)

Entry for [Boost make.fun's newest posts on X](https://make.fun/bounty/boost-x-daily-20261216-2000).

POSTS.json lists four quote posts answering recent @makefunai
updates. main.ts checks the list holds one to four links from a
single account, with no repeats and no house posts, then copies
POSTS.json unchanged into the output directory. Node 22+:

    MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

MIT licensed — see LICENSE.
