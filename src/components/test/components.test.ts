import { test, expect } from 'vitest'
import { render } from '@testing-library/vue'
import CpRadioBtn from '@/components/CpRadioBtn.vue'
test('CpRadioBtn', async () => {
  //1.单独挂载组件 并渲染
  const wrapper = render(CpRadioBtn, {
    props: {
      options: [
        {
          label: '选项1',
          value: '1',
        },
        {
          label: '选项2',
          value: '2',
        },
      ],
      modelValue: '2',
    },
  })
  //2.测试组件渲染
  wrapper.getByText('选项1')
  wrapper.getByText('选项2')

  //3.测试props
  expect(wrapper.queryByText('选项2')?.classList.contains('active')).toBe(true)

  //4.测试自定义事件
  wrapper.queryByText('选项2')?.click()
  expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['2'])
  //更新props
  await wrapper.rerender({
    modelValue: '1',
  })
  //再次判断是否被激活
  expect(wrapper.queryByText('选项1')?.classList.contains('active')).toBe(true)
})
