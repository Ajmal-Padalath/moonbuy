import { onRequestGet as __api_phonepe_status__id__js_onRequestGet } from "C:\\xampp\\htdocs\\shine-heaven\\shine-heaven\\functions\\api\\phonepe\\status\\[id].js"
import { onRequestPost as __api_phonepe_pay_js_onRequestPost } from "C:\\xampp\\htdocs\\shine-heaven\\shine-heaven\\functions\\api\\phonepe\\pay.js"
import { onRequestPost as __api_phonepe_refund_js_onRequestPost } from "C:\\xampp\\htdocs\\shine-heaven\\shine-heaven\\functions\\api\\phonepe\\refund.js"

export const routes = [
    {
      routePath: "/api/phonepe/status/:id",
      mountPath: "/api/phonepe/status",
      method: "GET",
      middlewares: [],
      modules: [__api_phonepe_status__id__js_onRequestGet],
    },
  {
      routePath: "/api/phonepe/pay",
      mountPath: "/api/phonepe",
      method: "POST",
      middlewares: [],
      modules: [__api_phonepe_pay_js_onRequestPost],
    },
  {
      routePath: "/api/phonepe/refund",
      mountPath: "/api/phonepe",
      method: "POST",
      middlewares: [],
      modules: [__api_phonepe_refund_js_onRequestPost],
    },
  ]