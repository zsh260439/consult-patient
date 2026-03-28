<template>
    <div class="tabs-content">
        <div class="con-item">
            <div class="con-head">
                <div class="avatar"><img :src="item.creatorAvatar" alt=""></div>
                <div class="info">
                    <p class="name">{{ item.creatorName }}</p>
                    <p>{{ item.creatorHospatalName }} {{ item.creatorDep }} {{ item.creatorTitles }}</p>
                </div>
                <button :loading="loading" @click="follow(item)">{{ item.likeFlag === 1 ? '已关注' : '关注' }}</button>
            </div>
            <div class="con-body">
                <h3 class="title">{{ item.title }}</h3>
                <p class="tags">
                    <span v-for="(tag, i) in item.topics" :key="i">{{ tag }}</span>
                </p>
                <p class="content">
                    {{ item.content.replace(/<[^>]+>/g, '') }}
                </p>
                <figure>
                    <img v-for="(img, i) in item.coverUrl" :key="i" :src="img" alt="" fit="cover">
                </figure>
            </div>
            <div class="con-foot">
                <span>{{ item.collectionNumber }}收藏</span>
                <span>{{ item.commentNumber }}条评论</span>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import type { Knowledge } from '@/types/consult';
import { useFollow } from '@/composables'
const { loading, follow } = useFollow('knowledge')
defineProps<{
    item: Knowledge,
}>()
</script>

<style scoped lang="scss">
.tabs-content {
    padding: 0 4vw;
}

.con-item {
    padding: 5.3333vmin 0 4vmin;
    border-bottom: .2667vmin solid var(--text5);
}

.con-head .avatar img {
    height: 10.1333vmin;
    width: 10.1333vw;
    border-radius: 50%;
}

.con-item .info {
    margin-left: 2.6667vw;
    height: 10.6667vmin;
    width: 40.5333vw;
    /* background-color: #2CB5A5; */
}

.con-head {
    display: flex;
    justify-content: space-between;
}

.con-head .name {
    color: #3C3E42;
    font-family: PingFang SC;
    font-weight: regular;
    font-size: 3.7333vmin;
    line-height: 5.8667vmin;
    letter-spacing: 0vmin;
    text-align: left;
}

.con-head p {
    color: #C3C3C5;
    font-family: PingFang SC;
    font-weight: regular;
    font-size: 3.2vmin;
    line-height: 4.8vmin;
    letter-spacing: 0vmin;
    text-align: left;
    //超出部分不要换行
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.con-head button {
    margin-left: 21.3333vw;
    height: 7.2vmin;
    width: 17.6vw;
    border-radius: 3.6vmin;
    border: .2667vmin solid #2CB5A5;
    color: var(--text-green);
    background-color: transparent;
    font-size: 2.9333vmin;
    line-height: 7.2vmin;
    text-align: center;
}

.con-body .title {
    color: #121826;
    font-family: PingFang SC;
    font-weight: medium;
    font-size: 4.2667vmin;
    line-height: 6.4vmin;
    letter-spacing: 0vmin;
    text-align: left;
    margin-bottom: 1.6vmin;
}

.con-body .tags {
    color: #2CB5A5;
    font-family: PingFang SC;
    font-weight: regular;
    font-size: 3.2vmin;
    line-height: 4.8vmin;
    letter-spacing: 0vmin;
    text-align: left;
    margin-bottom: 1.8667vmin;
}

.con-body .content {
    color: #3C3E42;
    font-family: PingFang SC;
    font-weight: regular;
    font-size: 3.7333vmin;
    line-height: 5.8667vmin;
    letter-spacing: 0vmin;
    text-align: left;
    overflow: hidden;
    text-overflow: ellipsis;
    //超出部分 不换行
    white-space: nowrap;
}

.con-body>figure {
    display: flex !important;
    justify-content: space-between !important;
    gap: 10px;
    margin: 10px 0;
    padding: 0;
}

.con-body>figure img {
    height: 28.2667vmin;
    width: 28.2667vw;
    border-radius: 2.6667vmin;
    object-fit: cover;
    flex: 1;
}

.con-foot {
    margin-top: 2.6667vmin;
    display: flex;
}

.con-foot span {
    color: #C3C3C5;
    font-family: PingFang SC;
    font-weight: regular;
    font-size: 3.2vmin;
    line-height: 4.8vmin;
    letter-spacing: 0vmin;
    text-align: left;
    margin-right: 2.6667vw;
}
</style>
