import Mock from 'mockjs'
export default [
  //模拟接口
  {
    url: '/patient/message/sys/list',
    method: 'GET',
    timeout: 500,
    response: () => {
      //返回模拟数据
      const data = []
      for (let i = 0; i < 10; i++) {
        data.push(
          Mock.mock({
            id: '@id',
            avatar: '@image("100x100")',
            title: '@ctitle(3,5)',
            content: '@ctitle(10,40)',
            createTime: '@datetime()',
            status: '@integer(0,1)',
            type: '@integer(1,3)',
          }),
        )
      }
      return {
        code: 10000,
        message: '模拟数据成功',
        data: data,
      }
    },
  },
]
