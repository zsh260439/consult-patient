type QCType = {
  Login: {
    check(): boolean
    getMe(cb: (openId: string) => void): void
  }
}
// 声明 QC 为 QCType 类型
declare const QC: QCType
