---
layout: page
permalink: /people/
title: People
description: Members of our Physical Multi-Agent Decision Making group at SJTU and Shanghai AI Laboratory.
nav: true
nav_order: 7

student_groups:
  - key: phd
    title: Ph.D. Students
    title_zh: 博士生
    short: 博士生
  - key: master
    title: "Master's Students"
    title_zh: 硕士生
    short: 硕士生
  - key: incoming_students
    title: Incoming Students
    title_zh: 即将入学
    short: 即将入学
  - key: intern
    title: "Research Interns & Visiting Students"
    title_zh: 实习生与访问同学
    short: 实习生
  - key: undergraduate
    title: Undergraduate Students
    title_zh: 本科生
    short: 本科生
  - key: alumni
    title: Alumni
    title_zh: 往届学生
    short: 往届学生
  - key: intern_alumni
    title: Intern Alumni
    title_zh: 往届实习生
    short: 往届实习生

# Add members to the matching list below. Keep sort_name in pinyin order so the
# cards stay alphabetized. Put profile photos in assets/img/ (for example,
# assets/img/students/alice.jpg) and use that relative path as image.
students:
  phd:
    - name: Zicai Cui
      image: students/zicai-cui.jpg
      sort_name: Cui Zicai
      affiliation: Shanghai Jiao Tong University
      research: Agent
    - name: Zihan Guo
      image: students/zihan-guo.jpg
      sort_name: Guo Zihan
      affiliation: Shanghai Innovation Institute
      research: Agent
      co_supervised_by: Prof. Weinan Zhang
    - name: Zhi Han
      image: students/zhi-han.jpg
      sort_name: Han Zhi
      affiliation: Shanghai Jiao Tong University
      research: Agent
    - name: Xiaohan Mao
      image: students/xiaohan-mao.jpg
      sort_name: Mao Xiaohan
      affiliation: Shanghai AI Laboratory · Joint Ph.D. student
      research: Embodied AI
    - name: Junru Song
      image: students/junru-song.jpg
      sort_name: Song Junru
      affiliation: Shanghai Jiao Tong University
      research: Embodied Agents
      co_supervised_by: Prof. Ying Wen
    - name: Yang Tang
      image: students/yang-tang.jpg
      sort_name: Tang Yang
      affiliation: Shanghai Jiao Tong University
      research: Embodied Agents
      co_supervised_by: Prof. Weinan Zhang
    - name: Wenhao Zhang
      image: students/wenhao-zhang.jpg
      homepage: "https://github.com/Bluixe"
      sort_name: Zhang Wenhao
      affiliation: Shanghai Jiao Tong University
      research: In-context Reinforcement Learning
      co_supervised_by: Prof. Ying Wen
    - name: Junyi Zhou
      sort_name: Zhou Junyi
      affiliation: "Fudan University & Shanghai AI Lab · Joint PhD student, class of 2026"
      research: AI for Cryptography
  master:
    - name: Fanxin Shen
      image: students/fanxin-shen.jpg
      sort_name: Shen Fanxin
      affiliation: "Shanghai Jiao Tong University · Master's student, Class of 2026"
      research: Agent
  incoming_students:
    - name: Xiangyu Miao
      image: students/xiangyu-miao.jpg
      homepage: "https://xiangyumiao.pages.dev/"
      sort_name: Miao Xiangyu
      affiliation: Shanghai Jiao Tong University · Incoming PhD, Class of 2027
      research: Humanoid Whole-body Intelligence
      co_supervised_by: Prof. Weinan Zhang
    - name: Yue Xin
      image: students/yue-xin.jpg
      sort_name: Xin Yue
      affiliation: Shanghai Jiao Tong University · Incoming PhD, Class of 2027
      research: Dexterous Manipulation and World Models
    - name: Chenlin Xu
      sort_name: Xu Chenlin
      affiliation: Shanghai Jiao Tong University · Incoming Joint PhD with OPPO, Class of 2027
      research: Physical Agents
    - name: Chenxi Zeng
      image: students/chenxi-zeng.jpg
      homepage: "https://chenxizeng930.github.io"
      sort_name: Zeng Chenxi
      affiliation: Shanghai Jiao Tong University · Incoming PhD, Class of 2027
      research: Physical Agents
  intern:
    - name: Wenbo Fei
      image: students/wenbo-fei.jpg
      sort_name: Fei Wenbo
      affiliation: Shanghai Jiao Tong University · Undergraduate, Class of 2024
      research: Embodied AI
    - name: Liao Gengyu
      sort_name: Gengyu Liao
      affiliation: Shanghai Jiao Tong University · Undergraduate, Class of 2024
      research: Embodied AI
    - name: Yutong Huang
      sort_name: Huang Yutong
      affiliation: South China University of Technology · Undergraduate, Class of 2024
      research: Embodied AI
    - name: Yihan Liu
      sort_name: Liu Yihan
      affiliation: Shanghai Jiao Tong University · Undergraduate, Class of 2024
      research: Embodied AI
    - name: Jiaqi Xu
      image: students/jiaqi-xu.jpg
      sort_name: Xu Jiaqi
      affiliation: Shanghai Jiao Tong University · Undergraduate, Class of 2024
      research: Physical Agents
    - name: Zhiwei Zhang
      sort_name: Zhang Zhiwei
      affiliation: Shanghai Jiao Tong University · Undergraduate, Class of 2024
      research: Embodied AI
  # undergraduate:
  # alumni:
  intern_alumni:
    - name: Chenyang Wan
      image: students/chenyang-wan.jpg
      homepage: "https://bryce-wan.github.io/"
      sort_name: Wan Chenyang
      affiliation: Shanghai AI Laboratory · Joint Ph.D. student
      research: Embodied AI
---
<div class="students">
  <p class="students-intro">
    Our students and interns advance Physical Multi-Agent Decision Making across decision foundations, embodied multi-agent interaction, and physical-world applications. Select a name to visit a personal homepage when one is available.
  </p>

  {% for grp in page.student_groups %}
    {% assign members = page.students[grp.key] %}
    {% if members and members.size > 0 %}
      <section class="student-group" id="{{ grp.key }}">
        <div class="student-group-head">
          <h2>{{ grp.title }}</h2>
          <span class="student-count">{{ members.size }}</span>
        </div>

        {% assign sorted_members = members | sort: "sort_name" %}
        <div class="student-grid">
          {% for student in sorted_members %}
            <article class="student-card">
              {% assign student_image = student.image | default: "no_photo.png" | prepend: "assets/img/" | relative_url %}
              <img class="student-card-image" src="{{ student_image }}" alt="{{ student.name }}" loading="lazy">
              <div class="student-card-body">
                {% if student.homepage %}
                  <h3><a href="{{ student.homepage }}" target="_blank" rel="noopener">{{ student.name }}</a></h3>
                {% else %}
                  <h3>{{ student.name }}</h3>
                {% endif %}
                {% if student.affiliation %}
                  <p class="student-affiliation">{{ student.affiliation }}</p>
                {% endif %}
                {% if student.research %}
                  <p class="student-research"><span class="student-label">Research</span> {{ student.research }}</p>
                {% endif %}
                {% if student.homepage %}
                  <a class="student-homepage" href="{{ student.homepage }}" target="_blank" rel="noopener">Homepage <span aria-hidden="true">↗</span></a>
                {% endif %}
                {% if student.co_supervised_by %}
                  <p class="student-cosupervisor">Co-supervised by {{ student.co_supervised_by }}</p>
                {% endif %}
              </div>
            </article>
          {% endfor %}
        </div>
      </section>
    {% endif %}
  {% endfor %}
</div>

<!--
Example entry:
- name: Student Name
  sort_name: Student Name
  affiliation: University · year/program
  image: students/student-name.jpg
  research: Embodied AI and multi-agent learning
  homepage: https://example.com
  co_supervised_by: Prof. Co-supervisor
-->
