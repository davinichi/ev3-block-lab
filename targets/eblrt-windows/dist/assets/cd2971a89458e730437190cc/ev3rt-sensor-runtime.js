// UART readiness comes from the EV3RT driver, never from a distance threshold.
export const SENSOR_READY_FEATURE='sensor-ready-before-start';
export const SENSOR_RUNTIME=String.raw`
#include <platform_interface_layer.h>
/* 起動時は作品のタスクをまだ動かさず、センサーの新しい通信データを待つ。 */
static void lab_sensor_message(const char *message,int port) {
    char line[32];snprintf(line,sizeof(line),"PORT %d",port+1);
    ev3_lcd_fill_rect(0,0,178,48,EV3_LCD_WHITE);
    ev3_lcd_draw_string(message,0,0);ev3_lcd_draw_string(line,0,16);
}
static void lab_sensor_error(int port,bool timeout) {
    lab_stop(15,true);
    lab_sensor_message(timeout?"SENSOR TIMEOUT":"SENSOR INIT ERROR",port);
    syslog(LOG_ERROR,"EBL SENSOR %s: port %d",timeout?"TIMEOUT":"INIT ERROR",port+1);
    /* エラー理由を5秒表示する。戻るボタンなら直ちに終了する。 */
    lab_wait(5000);lab_fail();
}
static void lab_prepare_uart(unsigned mask) {
    brickinfo_t info;
    int first=0;while(first<4 && !(mask&(1U<<first)))++first;
    if(first==4)return;
    if(fetch_brick_info(&info)!=E_OK || !info.uart_sensors)lab_sensor_error(first,false);
    uint16_t previous[4]={0,0,0,0};
    unsigned fresh[4]={0,0,0,0};bool seen[4]={false,false,false,false};
    SYSTIM start;lab_check(get_tim(&start));int displayed=-1;
    for (;;) {
        bool all=true;int pending=-1;
        for(int p=0;p<4;++p)if(mask&(1U<<p)) {
            const uart_data_t *sensor=&info.uart_sensors[p];
            if(!sensor->status || !sensor->actual || !sensor->raw)lab_sensor_error(p,false);
            unsigned status=(uint8_t)*sensor->status;
            if(!(status&UART_DATA_READY) || (status&UART_PORT_CHANGED)) {
                seen[p]=false;fresh[p]=0;
            }else {
                uint16_t actual=*sensor->actual;
                if(!seen[p]){previous[p]=actual;seen[p]=true;}
                else if(actual!=previous[p]){previous[p]=actual;if(fresh[p]<2)++fresh[p];}
            }
            /* READYだけの古いバッファを採用せず、新着データ2回も確認する。
             * 距離0やジャイロ角0は正当な値になり得るため判定に使わない。 */
            if(fresh[p]<2){all=false;if(pending<0)pending=p;}
        }
        if(all){ev3_lcd_fill_rect(0,0,178,48,EV3_LCD_WHITE);return;}
        if(displayed!=pending){lab_sensor_message("SENSOR PREPARING",pending);displayed=pending;}
        if(lab_elapsed(start)>=10000000.0)lab_sensor_error(pending,true);
        lab_wait(10); /* CPUを譲り、戻るボタンも確認する。 */
    }
}
`;
