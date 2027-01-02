// 返回码，见技术文档「返回格式」。msg 是能直接给用户看的一句话
export const MSG: Record<number, string> = {
  1001: '请先注册',
  1002: '你没有权限做这一步',
  1003: '没有找到，可能已经被删了',
  1004: '填的内容不对',
  1006: '文字里有不合适的内容，请改一下',
  1007: '一个人最多三本族谱',
  1009: '这一位已经有人认领了',
  1010: '这个手机号已经注册过了',
  1011: '名字没对上',
  1012: '现在不能这样做',
  5000: '服务出错了，请再试一次',
};
export class Fail extends Error {
  code: number; data?: object;
  constructor(code: number, msg?: string, data?: object) { super(msg ?? MSG[code]); this.code = code; this.data = data; }
}
/** 入参不对，field 是哪一项 */
export const badField = (field: string, msg?: string) => new Fail(1004, msg, { field });
