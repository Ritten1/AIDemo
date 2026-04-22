// 自定义错误类
// 以后所有业务错误都用它
export class HttpException extends Error {
  // 自带两个属性：状态码 + 消息
  public readonly code: number;
  public readonly message: string;

  // 使用方法：throw new HttpException(400, "缺少参数")
  constructor(code: number, message: string) {
    super(message);
    this.code = code;
    this.message = message;
  }
}
