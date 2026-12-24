"""混凝土立方体抗压强度代表值计算（GB/T 50081-2019）。

规则：一组三个试件，以中间值为代表值；当最大值或最小值与中间值
之差超过中间值的15%时，取中间值；当最大值和最小值与中间值之差
均超过15%时，该组结果无效。
尺寸换算系数：100mm→0.95，150mm→1.00，200mm→1.05。
"""

COEFF = {100: 0.95, 150: 1.00, 200: 1.05}


def representative(loads_kn, size_mm=150):
    """loads_kn: 三个试件破坏荷载(kN)；返回代表值 MPa，无效返回 None。"""
    if len(loads_kn) != 3:
        raise ValueError("一组应为三个试件")
    area = size_mm * size_mm  # mm^2
    strengths = sorted(load * 1000 / area * COEFF[size_mm] for load in loads_kn)
    low, mid, high = strengths
    if (high - mid) / mid > 0.15 and (mid - low) / mid > 0.15:
        return None  # 该组无效
    return round(mid, 1)


if __name__ == "__main__":
    print(representative([692.73, 692.47, 693.98], 150), "MPa")  # 示例
