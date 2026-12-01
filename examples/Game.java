// Coin Circuit · Java 21
// SPEED와 POINTS를 바꾸고 다시 컴파일하세요.
public class Game {
    static final double SPEED = 180;
    static final int POINTS = 10;
    static double x=48, y=48;
    static int score=0, hp=3;
    static double[][] walls={{160,80,32,160},{320,224,32,144},{448,64,32,128}};
    static double[][] coins={{112,48},{256,96},{400,208},{528,320},{240,336}};
    static boolean[] taken=new boolean[5];
    public static String reset(){
        x=48;y=48;score=0;hp=3;taken=new boolean[5];
        return snapshot();
    }
    public static String step(double dx,double dy,double dt){
        boolean done=true;for(boolean b:taken)if(!b)done=false;
        if(hp<=0||done)return snapshot();
        double n=Math.max(1,Math.hypot(dx,dy));
        double nx=Math.max(12,Math.min(564,x+dx/n*SPEED*dt));
        double ny=Math.max(12,Math.min(372,y+dy/n*SPEED*dt));
        boolean hit=false;
        for(double[] w:walls)
            if(nx+10>w[0]&&nx-10<w[0]+w[2]&&ny+10>w[1]&&ny-10<w[1]+w[3])hit=true;
        if(hit){hp--;x=48;y=48;}else{x=nx;y=ny;}
        for(int i=0;i<coins.length;i++)
            if(!taken[i]&&Math.hypot(x-coins[i][0],y-coins[i][1])<22){taken[i]=true;score+=POINTS;}
        return snapshot();
    }
    public static String snapshot(){
        StringBuilder c=new StringBuilder("[");
        for(int i=0;i<coins.length;i++)if(!taken[i]){
            if(c.length()>1)c.append(",");
            c.append("[").append(coins[i][0]).append(",").append(coins[i][1]).append("]");
        }
        c.append("]");
        return "{\"v\":1,\"type\":\"state\",\"player\":{\"x\":"+x+",\"y\":"+y+"},\"score\":"+score+",\"hp\":"+hp+",\"speed\":"+SPEED+",\"coins\":"+c+",\"walls\":[[160,80,32,160],[320,224,32,144],[448,64,32,128]]}";
    }
}